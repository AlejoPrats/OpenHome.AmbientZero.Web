import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env['CI'];
const baseURL = `http://localhost:${process.env['DEMO_PORT'] ?? 4300}`;

export default defineConfig({
  testDir: './demo',
  outputDir: '../test-results/demo',
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI
    ? [['list'], ['html', { open: 'never', outputFolder: '../playwright-report/demo' }], ['github']]
    : [['list'], ['html', { open: 'never', outputFolder: '../playwright-report/demo' }]],
  use: {
    baseURL,
    serviceWorkers: 'block',
    trace: isCI ? 'on-first-retry' : 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: 'node e2e/support/serve-demo.ts',
    cwd: '..',
    url: baseURL,
    reuseExistingServer: !isCI,
  },
});
