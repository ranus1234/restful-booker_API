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

  test('rejects a booking with missing required fields', async ({
    bookingApi,
  }) => {
    test.fail(true, 'BUG-BOOK-01: POST /booking with {} returns 500 instead of 400');
    const response = await bookingApi.createBooking({});

    expect(response.status()).toBe(400);
  });

  test('rejects a booking with invalid field types and dates', async ({
    bookingApi,
    authToken,
  }) => {
    test.fail(
      true,
      'BUG-BOOK-02: no input validation; "abc" price becomes null, "nope" date becomes "0NaN-aN-aN"',
    );
    const response = await bookingApi.createBooking({
      ...bookingPayload,
      totalprice: 'abc',
      bookingdates: { checkin: 'nope', checkout: bookingPayload.bookingdates.checkout },
    });

    try {
      expect(response.status()).toBe(400);
    } finally {
      // The API wrongly accepted it, so remove the junk record from the shared server.
      if (response.ok()) {
        const { bookingid } = await response.json();
        await bookingApi.deleteBooking(bookingid, authToken);
      }
    }
  });

  test('rejects a booking whose check-out is before check-in', async ({
    bookingApi,
    authToken,
  }) => {
    test.fail(true, 'BUG-BOOK-02: no input validation; checkout before checkin is accepted');
    const response = await bookingApi.createBooking({
      ...bookingPayload,
      bookingdates: { checkin: '2025-03-10', checkout: '2025-03-01' },
    });

    try {
      expect(response.status()).toBe(400);
    } finally {
      if (response.ok()) {
        const { bookingid } = await response.json();
        await bookingApi.deleteBooking(bookingid, authToken);
      }
    }
  });

  test('returns 404 when updating a booking that does not exist', async ({
    bookingApi,
    authToken,
  }) => {
    test.fail(true, 'BUG-BOOK-03: PUT on a missing booking returns 405 instead of 404');
    const response = await bookingApi.updateBooking(
      999999999,
      bookingPayload,
      authToken,
    );

    expect(response.status()).toBe(404);
  });

  test('returns 404 when deleting a booking that does not exist', async ({
    bookingApi,
    authToken,
  }) => {
    test.fail(true, 'BUG-BOOK-03: DELETE on a missing booking returns 405 instead of 404');
    const response = await bookingApi.deleteBooking(999999999, authToken);

    expect(response.status()).toBe(404);
  });
});
