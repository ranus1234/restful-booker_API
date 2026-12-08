import { test, expect } from '../../fixtures/index.js';
import {
  bookingPayload,
  partialBookingPayload,
} from '../../data/bookingData.js';

test.describe('Booking API error handling', () => {
  test('rejects PUT without an authentication token', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.updateBooking(
      createdBookingId,
      bookingPayload,
    );

    expect(response.status()).toBe(403);
  });

  test('rejects PUT with an invalid authentication token', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.updateBooking(
      createdBookingId,
      bookingPayload,
      'invalid-token',
    );

    expect(response.status()).toBe(403);
  });

  test('rejects PATCH without an authentication token', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.partialUpdateBooking(
      createdBookingId,
      { firstname: 'Unauthorized' },
    );

    expect(response.status()).toBe(403);
  });

  test('rejects PATCH with an invalid authentication token', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.partialUpdateBooking(
      createdBookingId,
      partialBookingPayload,
      'invalid-token',
    );

    expect(response.status()).toBe(403);
  });

  test('rejects DELETE without an authentication token', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.deleteBooking(createdBookingId);

    expect(response.status()).toBe(403);
  });

  test('rejects DELETE with an invalid authentication token', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.deleteBooking(
      createdBookingId,
      'invalid-token',
    );

    expect(response.status()).toBe(403);
  });

  test('returns not found for an invalid booking ID', async ({ bookingApi }) => {
    const response = await bookingApi.getBooking(999999999);

    expect(response.status()).toBe(404);
  });

  test('rejects a malformed booking payload', async ({ bookingApi }) => {
    const response = await bookingApi.createBooking('{ invalid json');

    expect(response.status()).toBe(400);
  });

  test('returns an error when required booking fields are missing', async ({
    bookingApi,
  }) => {
    const response = await bookingApi.createBooking({});

    expect(response.status()).toBe(500);
    expect(await response.text()).toBeTruthy();
  });
});
