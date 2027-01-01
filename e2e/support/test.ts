import { test as base } from '@playwright/test';

import { E2eBackend } from './e2e-backend';

export const test = base.extend<{ api: E2eBackend }>({
  api: [
    async ({ page }, use) => {
      const api = new E2eBackend(page);
      await api.install();
      await use(api);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
