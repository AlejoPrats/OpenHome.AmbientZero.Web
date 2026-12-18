import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';

import { expect, test } from '../support/test';
import { SensorDetailPage } from '../pages/sensor-detail-page';
import { SensorListPage } from '../pages/sensor-list-page';
import { SiteLayout } from '../pages/site-layout';

test.describe('Sensor detail', () => {
  let sensor: SensorInformationResponse;

  test.beforeEach(async ({ api, page }) => {
    [sensor] = api.sensors;
    const layout = new SiteLayout(page);
    const sensorList = new SensorListPage(page);
    const sensorDetail = new SensorDetailPage(page);
    await page.goto('/');
    await layout.goToSection('Sensors');
    await sensorList.edit(sensor.deviceVirtualName!);
    await expect(sensorDetail.deviceName(sensor.deviceVirtualName!)).toBeVisible();
  });

  test('should rename the sensor', async ({ api, page }) => {
    const sensorDetail = new SensorDetailPage(page);

    await sensorDetail.rename('Renamed Sensor');

    await expect(sensorDetail.deviceName('Renamed Sensor')).toBeVisible();
    expect(api.lastBodyOf('PATCH', '/Sensor/UpdateSensorName')).toMatchObject({
      virtualName: 'Renamed Sensor',
    });
  });

  test('should save the notification light settings', async ({ api, page }) => {
    const sensorDetail = new SensorDetailPage(page);

    await sensorDetail.applyChanges();

    await expect(page.getByText('Sensor Settings Saved Successfully')).toBeVisible();
    expect(api.callsTo('PATCH', '/Sensor/UpdateSensorSettings')).toHaveLength(1);
  });

  test('should go back to the list when cancelled', async ({ page }) => {
    const sensorDetail = new SensorDetailPage(page);

    await sensorDetail.cancelButton.click();

    await expect(page).toHaveURL(/\/list$/);
  });
});
