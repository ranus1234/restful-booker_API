import { test, expect } from '../../fixtures/index.js';
import { ADMIN_CREDENTIALS } from '../../config/env.js';
import { defect, expectKnownDefect } from '../support/knownDefect.js';

const BAD_CREDS = defect('BUG-AUTH-01', 'returns 200 {"reason":"Bad credentials"} instead of 401');
const NO_CREDS = defect('BUG-AUTH-02', 'missing credentials/body return 200 instead of 400');

function expectRejected(response) {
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

  test('rejects a wrong username', BAD_CREDS, async ({ authApi }) => {
    const response = await authApi.createToken({
      username: 'invalid-user',
      password: ADMIN_CREDENTIALS.password,
    });

    await expectKnownDefect('BUG-AUTH-01', () => expectRejected(response));
  });

  test('rejects a wrong password', BAD_CREDS, async ({ authApi }) => {
    const response = await authApi.createToken({
      username: ADMIN_CREDENTIALS.username,
      password: 'invalid-password',
    });

    await expectKnownDefect('BUG-AUTH-01', () => expectRejected(response));
  });

  test('rejects an empty credentials object', NO_CREDS, async ({ authApi }) => {
    const response = await authApi.createToken({});

    await expectKnownDefect('BUG-AUTH-02', () => expectRejected(response));
  });

  test('rejects a missing username', NO_CREDS, async ({ authApi }) => {
    const response = await authApi.createToken({
      password: ADMIN_CREDENTIALS.password,
    });

    await expectKnownDefect('BUG-AUTH-02', () => expectRejected(response));
  });

  test('rejects a missing password', NO_CREDS, async ({ authApi }) => {
    const response = await authApi.createToken({
      username: ADMIN_CREDENTIALS.username,
    });

    await expectKnownDefect('BUG-AUTH-02', () => expectRejected(response));
  });

  test('rejects a missing request body', NO_CREDS, async ({ authApi }) => {
    const response = await authApi.createToken();

    await expectKnownDefect('BUG-AUTH-02', () => expectRejected(response));
  });

  test('never issues a token for bad credentials', async ({ authApi }) => {
    const response = await authApi.createToken({
      username: ADMIN_CREDENTIALS.username,
      password: 'invalid-password',
    });

    expect(await response.json()).not.toHaveProperty('token');
  });
});
