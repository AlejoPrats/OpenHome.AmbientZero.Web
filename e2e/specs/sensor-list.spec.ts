import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';

import { expect, test } from '../support/test';
import { SensorDetailPage } from '../pages/sensor-detail-page';
import { SensorListPage } from '../pages/sensor-list-page';
import { SiteLayout } from '../pages/site-layout';

test.describe('Sensor list', () => {
  let sensor: SensorInformationResponse;
  let unnamedSensor: SensorInformationResponse;

  test.beforeEach(async ({ api, page }) => {
    [sensor, unnamedSensor] = api.sensors;
    const layout = new SiteLayout(page);
    const sensorList = new SensorListPage(page);
    await page.goto('/');
    await layout.goToSection('Sensors');
    await expect(sensorList.rows).toHaveCount(api.sensors.length);
  });

  test('should fit the sensor table without a horizontal scroll on desktop', async ({ page }) => {
    const sensorList = new SensorListPage(page);

    const overflow = await sensorList.table.evaluate(
      (table) => table.scrollWidth - table.clientWidth,
    );

    expect(overflow).toBe(0);
  });

  test('should show the custom name of a named sensor', async ({ page }) => {
    const sensorList = new SensorListPage(page);

    await expect(sensorList.row(sensor.deviceVirtualName!)).toContainText(
      String(sensor.lastReadingValue),
    );
  });

  test('should show the device ID of a sensor without a name', async ({ page }) => {
    const sensorList = new SensorListPage(page);

    await expect(sensorList.row(unnamedSensor.deviceId)).toBeVisible();
  });

  test('should show the battery as a percentage', async ({ page }) => {
    const sensorList = new SensorListPage(page);

    await expect(sensorList.row(sensor.deviceVirtualName!)).toContainText(
      `${sensor.batteryPercentage}%`,
    );
  });

  test('should show raw battery readings when chosen', async ({ page }) => {
    const sensorList = new SensorListPage(page);

    await sensorList.showRawBatteryReadings();

    await expect(sensorList.row(sensor.deviceVirtualName!)).toContainText(
      String(sensor.rawADCReading),
    );
  });

  test('should offer an option to show hidden sensors', async ({ page }) => {
    const sensorList = new SensorListPage(page);

    await sensorList.openDisplayOptions();

    await expect(sensorList.hiddenSensorsOption).toBeVisible();
  });

  test('should hide a sensor', async ({ api, page }) => {
    const sensorList = new SensorListPage(page);

    await sensorList.hide(sensor.deviceVirtualName!);

    await expect(sensorList.row(sensor.deviceVirtualName!)).toBeHidden();
    await expect(sensorList.rows).toHaveCount(api.sensors.length - 1);
  });

  test('should keep a hidden sensor hidden after a reload', async ({ page }) => {
    const layout = new SiteLayout(page);
    const sensorList = new SensorListPage(page);
    await sensorList.hide(sensor.deviceVirtualName!);
    await expect(sensorList.row(sensor.deviceVirtualName!)).toBeHidden();

    await page.goto('/');
    await layout.goToSection('Sensors');

    await expect(sensorList.row(unnamedSensor.deviceId)).toBeVisible();
    await expect(sensorList.row(sensor.deviceVirtualName!)).toBeHidden();
  });

  test('should open the sensor detail from the edit action', async ({ page }) => {
    const sensorList = new SensorListPage(page);
    const sensorDetail = new SensorDetailPage(page);

    await sensorList.edit(sensor.deviceVirtualName!);

    await expect(page).toHaveURL(/\/sensorDetail\/1$/);
    await expect(sensorDetail.deviceName(sensor.deviceVirtualName!)).toBeVisible();
  });

  test('should show the new name of a renamed sensor', async ({ api, page }) => {
    const sensorList = new SensorListPage(page);

    await sensorList.rename(sensor.deviceVirtualName!, 'Renamed Sensor');

    await expect(sensorList.row('Renamed Sensor')).toBeVisible();
    await expect(sensorList.row(sensor.deviceVirtualName!)).toBeHidden();
    expect(api.lastBodyOf('PATCH', '/Sensor/UpdateSensorName')).toMatchObject({
      deviceId: sensor.deviceId,
      virtualName: 'Renamed Sensor',
    });
  });

  test.describe('when deleting a sensor', () => {
    test.beforeEach(async ({ page }) => {
      const sensorList = new SensorListPage(page);
      await sensorList.delete(sensor.deviceVirtualName!);
    });

    test('should ask for confirmation', async ({ page }) => {
      const sensorList = new SensorListPage(page);

      await expect(sensorList.deleteConfirmation).toBeVisible();
    });

    test('should delete the sensor after confirming', async ({ api, page }) => {
      const sensorList = new SensorListPage(page);

      await sensorList.answerDeleteConfirmation('Yes');

      await expect.poll(() => api.callsTo('DELETE', '/Sensor/DeleteSensor').length).toBe(1);
      expect(api.callsTo('DELETE', '/Sensor/DeleteSensor')[0].query.get('sensorId')).toBe('1');
    });

    test('should remove the deleted sensor from the list', async ({ page }) => {
      const sensorList = new SensorListPage(page);

      await sensorList.answerDeleteConfirmation('Yes');

      await expect(sensorList.row(sensor.deviceVirtualName!)).toBeHidden({ timeout: 3_000 });
    });

    test('should keep the sensor when cancelled', async ({ api, page }) => {
      const sensorList = new SensorListPage(page);

      await sensorList.answerDeleteConfirmation('No');
      await expect(sensorList.deleteConfirmation).toBeHidden();

      expect(api.callsTo('DELETE', '/Sensor/DeleteSensor')).toHaveLength(0);
    });
  });
});
