import { test, expect } from '../../fixtures/index.js';
import { defect, expectKnownDefect } from '../support/knownDefect.js';

test.describe('Health API', () => {
  test('/ping is reachable', async ({ healthApi }) => {
    const response = await healthApi.checkHealth();

    expect(response.ok()).toBe(true);
  });

  test(
    '/ping returns 200 OK',
    defect('BUG-GEN-01', '/ping returns 201 Created instead of 200 OK'),
    async ({ healthApi }) => {
      const response = await healthApi.checkHealth();

      await expectKnownDefect('BUG-GEN-01', () => {
        expect(response.status()).toBe(200);
      });
    },
  );
});
