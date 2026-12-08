import { test, expect } from '../../fixtures/index.js';
import { ADMIN_CREDENTIALS } from '../../config/env.js';

test.describe('Authentication API', () => {
  test('generates a token with valid credentials', async ({ authApi }) => {
    const response = await authApi.createToken(ADMIN_CREDENTIALS);

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      token: expect.any(String),
    });
  });

  test('returns an error reason for invalid credentials', async ({ authApi }) => {
    const response = await authApi.createToken({
      username: 'invalid-user',
      password: 'invalid-password',
    });

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      reason: 'Bad credentials',
    });
  });

  test('validates a missing request body', async ({ authApi }) => {
    const response = await authApi.createToken();

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      reason: 'Bad credentials',
    });
  });
});
