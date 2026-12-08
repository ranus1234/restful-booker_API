import { test, expect } from '../../fixtures/index.js';
import {
  bookingPayload,
  partialBookingPayload,
  updatedBookingPayload,
} from '../../data/bookingData.js';
import { defect, expectKnownDefect } from '../support/knownDefect.js';

test.describe('Booking CRUD API', () => {
  test('creates a booking', async ({ bookingApi, authToken }) => {
    const response = await bookingApi.createBooking(bookingPayload);
    const body = await response.json();

    try {
      expect(response.status()).toBe(200);
      expect(body.bookingid).toEqual(expect.any(Number));
      expect(body.booking).toEqual(bookingPayload);
    } finally {
      // Always remove the record, even if an assertion above failed.
      if (Number.isInteger(body.bookingid)) {
        const cleanup = await bookingApi.deleteBooking(body.bookingid, authToken);
        expect(cleanup.ok()).toBe(true);
      }
    }
  });

  test('fetches a booking by ID', async ({ bookingApi, createdBookingId }) => {
    const response = await bookingApi.getBooking(createdBookingId);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toEqual(bookingPayload);
  });

  test('lists booking IDs without filters', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.getBookingIds();

    expect(response.status()).toBe(200);
    const bookings = await response.json();
    expect(bookings.length).toBeGreaterThan(0);
    expect(bookings).toContainEqual({ bookingid: createdBookingId });
  });

  test('filters booking IDs by first name', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.getBookingIds({
      firstname: bookingPayload.firstname,
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual({
      bookingid: createdBookingId,
    });
  });

  test('filters booking IDs by last name', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.getBookingIds({
      lastname: bookingPayload.lastname,
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual({
      bookingid: createdBookingId,
    });
  });

  test('filters booking IDs by first and last name', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.getBookingIds({
      firstname: bookingPayload.firstname,
      lastname: bookingPayload.lastname,
    });

    expect(response.status()).toBe(200);
    const bookings = await response.json();
    expect(bookings).toContainEqual({ bookingid: createdBookingId });
  });

  test('check-in filter returns bookings checking in after the given date', async ({
    bookingApi,
    createdBookingId,
  }) => {
    // Filter date is deliberately the day BEFORE the booking's check-in: the live
    // API treats the filter as strictly "greater than" (see BUG-BOOK-04 below).
    const dayBefore = new Date(
      `${bookingPayload.bookingdates.checkin}T00:00:00.000Z`,
    );
    dayBefore.setUTCDate(dayBefore.getUTCDate() - 1);

    const response = await bookingApi.getBookingIds({
      checkin: dayBefore.toISOString().slice(0, 10),
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual({
      bookingid: createdBookingId,
    });
  });

  test(
    'check-in filter includes a booking checking in on the same date',
    defect('BUG-BOOK-04', 'checkin filter is exclusive (>) although docs say >=; checkout is inclusive'),
    async ({ bookingApi, createdBookingId }) => {
      const response = await bookingApi.getBookingIds({
        checkin: bookingPayload.bookingdates.checkin,
      });

      expect(response.status()).toBe(200);
      const bookings = await response.json();
      await expectKnownDefect('BUG-BOOK-04', () => {
        expect(bookings).toContainEqual({ bookingid: createdBookingId });
      });
    },
  );

  test('filters booking IDs by check-out date', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.getBookingIds({
      checkout: bookingPayload.bookingdates.checkout,
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual({
      bookingid: createdBookingId,
    });
  });

  test(
    'honours the Accept header when XML is requested',
    defect('BUG-GEN-03', 'Accept: application/xml is ignored; JSON returned instead of XML or 406'),
    async ({ bookingApi }) => {
      const response = await bookingApi.getBookingIds({}, { Accept: 'application/xml' });

      expect(response.status()).toBe(200);
      await expectKnownDefect('BUG-GEN-03', () => {
        expect(response.headers()['content-type']).toContain('application/xml');
      });
    },
  );

  test('replaces a booking with PUT', async ({
    bookingApi,
    authToken,
    createdBookingId,
  }) => {
    const response = await bookingApi.updateBooking(
      createdBookingId,
      updatedBookingPayload,
      authToken,
    );

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toEqual(updatedBookingPayload);
  });

  test('updates selected booking fields with PATCH', async ({
    bookingApi,
    authToken,
    createdBookingId,
  }) => {
    const response = await bookingApi.partialUpdateBooking(
      createdBookingId,
      partialBookingPayload,
      authToken,
    );

    expect(response.status()).toBe(200);
    await expect(response.json()).resolves.toMatchObject(partialBookingPayload);

    const fetchedResponse = await bookingApi.getBooking(createdBookingId);
    expect(fetchedResponse.status()).toBe(200);
    await expect(fetchedResponse.json()).resolves.toEqual({
      ...bookingPayload,
      ...partialBookingPayload,
    });
  });

  test('deletes a booking and it can no longer be fetched', async ({
    bookingApi,
    authToken,
    createdBookingId,
  }) => {
    const response = await bookingApi.deleteBooking(createdBookingId, authToken);

    expect(response.ok()).toBe(true);
    expect((await bookingApi.getBooking(createdBookingId)).status()).toBe(404);
  });

  test(
    'DELETE returns a standard success status',
    defect('BUG-GEN-02', 'DELETE returns 201 Created (body "Created") instead of 200/204'),
    async ({ bookingApi, authToken, createdBookingId }) => {
      const response = await bookingApi.deleteBooking(createdBookingId, authToken);

      await expectKnownDefect('BUG-GEN-02', () => {
        expect([200, 204]).toContain(response.status());
      });
    },
  );
});
