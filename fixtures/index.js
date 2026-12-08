import { test as base, expect } from '@playwright/test';
import { AuthApi } from '../api/AuthApi.js';
import { BookingApi } from '../api/BookingApi.js';
import { HealthApi } from '../api/HealthApi.js';
import { ADMIN_CREDENTIALS } from '../config/env.js';
import { bookingPayload } from '../data/bookingData.js';

export const test = base.extend({
  authApi: async ({ request }, use) => {
    await use(new AuthApi(request));
  },

  bookingApi: async ({ request }, use) => {
    await use(new BookingApi(request));
  },

  healthApi: async ({ request }, use) => {
    await use(new HealthApi(request));
  },

  authToken: async ({ authApi }, use) => {
    const response = await authApi.createToken(ADMIN_CREDENTIALS);
    if (!response.ok()) {
      throw new Error(`Token creation failed with HTTP ${response.status()}`);
    }

    const body = await response.json();
    if (typeof body.token !== 'string' || body.token.length === 0) {
      throw new Error('Token creation response did not contain a token');
    }

    await use(body.token);
  },

  createdBookingId: async ({ bookingApi, authToken }, use) => {
    const response = await bookingApi.createBooking(bookingPayload);
    if (!response.ok()) {
      throw new Error(
        `Booking setup failed with HTTP ${response.status()}: ${await response.text()}`,
      );
    }

    const body = await response.json();
    if (!Number.isInteger(body.bookingid)) {
      throw new Error('Booking setup response did not contain a numeric bookingid');
    }

    const id = body.bookingid;
    await use(id);

    const cleanupResponse = await bookingApi.deleteBooking(id, authToken);
    if (
      !cleanupResponse.ok() &&
      cleanupResponse.status() !== 404 &&
      cleanupResponse.status() !== 405
    ) {
      throw new Error(
        `Booking cleanup failed for ${id} with HTTP ${cleanupResponse.status()}`,
      );
    }
  },
});

export { expect };
