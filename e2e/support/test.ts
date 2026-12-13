import { test as base } from '@playwright/test';

import { MockApi } from './mock-api';

export const test = base.extend<{ api: MockApi }>({
  api: [
    async ({ page }, use) => {
      const api = new MockApi(page);
      await api.install();
      await use(api);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
