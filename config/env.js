export const BASE_URL =
  process.env.BASE_URL ?? 'https://restful-booker.herokuapp.com';

export const ADMIN_USER = process.env.ADMIN_USER ?? 'admin';
export const ADMIN_PASS = process.env.ADMIN_PASS ?? 'password123';

export const ADMIN_CREDENTIALS = {
  username: ADMIN_USER,
  password: ADMIN_PASS,
};
