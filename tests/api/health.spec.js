import { test, expect } from '../../fixtures/index.js';

test.describe('Health API', () => {
  test('returns 201 within two seconds', async ({ healthApi }) => {
    const startedAt = performance.now();
    const response = await healthApi.checkHealth();
    const responseTimeMs = performance.now() - startedAt;

    expect(response.status()).toBe(201);
    expect(responseTimeMs).toBeLessThan(2000);
  });
});
