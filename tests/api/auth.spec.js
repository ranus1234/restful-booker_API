import { test, expect } from '../../fixtures/index.js';
import { ADMIN_CREDENTIALS } from '../../config/env.js';

async function expectBadCredentials(response) {
  expect(response.status()).toBe(200);
  await expect(response.json()).resolves.toMatchObject({
    reason: 'Bad credentials',
  });
}

test.describe('Authentication API', () => {
  test('generates a token with valid credentials', async ({ authApi }) => {
    const response = await authApi.createToken(ADMIN_CREDENTIALS);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.token).toEqual(expect.any(String));
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('rejects a wrong username', async ({ authApi }) => {
    const response = await authApi.createToken({
      username: 'invalid-user',
      password: ADMIN_CREDENTIALS.password,
    });

    await expectBadCredentials(response);
  });

  test('rejects a wrong password', async ({ authApi }) => {
    const response = await authApi.createToken({
      username: ADMIN_CREDENTIALS.username,
      password: 'invalid-password',
    });

    await expectBadCredentials(response);
  });

  test('handles an empty credentials object', async ({ authApi }) => {
    const response = await authApi.createToken({});

    await expectBadCredentials(response);
  });

  test('handles a missing username', async ({ authApi }) => {
    const response = await authApi.createToken({
      password: ADMIN_CREDENTIALS.password,
    });

    await expectBadCredentials(response);
  });

  test('handles a missing password', async ({ authApi }) => {
    const response = await authApi.createToken({
      username: ADMIN_CREDENTIALS.username,
    });

    await expectBadCredentials(response);
  });

  test('validates a missing request body', async ({ authApi }) => {
    const response = await authApi.createToken();

    await expectBadCredentials(response);
  });
});
