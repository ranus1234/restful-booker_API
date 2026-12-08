import { test, expect } from '../../fixtures/index.js';
import { ADMIN_CREDENTIALS } from '../../config/env.js';

// Known defects use test.fail(): the test asserts the CORRECT behaviour, so it
// is reported as "expected failure" while the bug exists and turns red as soon
// as the API is fixed (remove the test.fail line then). See README "Known defects".
async function expectRejected(response) {
  expect([400, 401]).toContain(response.status());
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
    test.fail(true, 'BUG-AUTH-01: API returns 200 {"reason":"Bad credentials"} instead of 401');
    const response = await authApi.createToken({
      username: 'invalid-user',
      password: ADMIN_CREDENTIALS.password,
    });

    await expectRejected(response);
  });

  test('rejects a wrong password', async ({ authApi }) => {
    test.fail(true, 'BUG-AUTH-01: API returns 200 {"reason":"Bad credentials"} instead of 401');
    const response = await authApi.createToken({
      username: ADMIN_CREDENTIALS.username,
      password: 'invalid-password',
    });

    await expectRejected(response);
  });

  test('rejects an empty credentials object', async ({ authApi }) => {
    test.fail(true, 'BUG-AUTH-02: missing credentials return 200 instead of 400');
    const response = await authApi.createToken({});

    await expectRejected(response);
  });

  test('rejects a missing username', async ({ authApi }) => {
    test.fail(true, 'BUG-AUTH-02: missing credentials return 200 instead of 400');
    const response = await authApi.createToken({
      password: ADMIN_CREDENTIALS.password,
    });

    await expectRejected(response);
  });

  test('rejects a missing password', async ({ authApi }) => {
    test.fail(true, 'BUG-AUTH-02: missing credentials return 200 instead of 400');
    const response = await authApi.createToken({
      username: ADMIN_CREDENTIALS.username,
    });

    await expectRejected(response);
  });

  test('rejects a missing request body', async ({ authApi }) => {
    test.fail(true, 'BUG-AUTH-02: missing body returns 200 instead of 400');
    const response = await authApi.createToken();

    await expectRejected(response);
  });

  test('never issues a token for bad credentials', async ({ authApi }) => {
    const response = await authApi.createToken({
      username: ADMIN_CREDENTIALS.username,
      password: 'invalid-password',
    });

    expect(await response.json()).not.toHaveProperty('token');
  });
});
