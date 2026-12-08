export const BASE_URL =
  process.env.BASE_URL || 'https://restful-booker.herokuapp.com';

// Defaults are the publicly documented demo credentials of the restful-booker
// sandbox (not a secret). Override via env for any other environment; `||` also
// ignores empty strings, e.g. an unset CI secret.
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'password123';

export const ADMIN_CREDENTIALS = {
  username: ADMIN_USER,
  password: ADMIN_PASS,
};
