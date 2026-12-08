import { test, expect } from '../../fixtures/index.js';

test.describe('Health API', () => {
  test('/ping is reachable', async ({ healthApi }) => {
    const response = await healthApi.checkHealth();

    expect(response.ok()).toBe(true);
  });

  test('/ping returns 200 OK', async ({ healthApi }) => {
    test.fail(true, 'BUG-GEN-01: /ping returns 201 Created instead of 200 OK');
    const response = await healthApi.checkHealth();

    expect(response.status()).toBe(200);
  });
});
