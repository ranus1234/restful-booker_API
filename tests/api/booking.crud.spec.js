import { test, expect } from '../../fixtures/index.js';
import {
  bookingPayload,
  partialBookingPayload,
  updatedBookingPayload,
} from '../../data/bookingData.js';

test.describe('Booking CRUD API', () => {
  test('creates a booking', async ({ bookingApi, authToken }) => {
    const response = await bookingApi.createBooking(bookingPayload);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.bookingid).toEqual(expect.any(Number));
    expect(body.booking).toEqual(bookingPayload);

    const cleanup = await bookingApi.deleteBooking(body.bookingid, authToken);
    expect(cleanup.status()).toBe(201);
  });

  test('fetches a booking by ID', async ({ bookingApi, createdBookingId }) => {
    const response = await bookingApi.getBooking(createdBookingId);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toEqual({
      firstname: expect.any(String),
      lastname: expect.any(String),
      totalprice: expect.any(Number),
      depositpaid: expect.any(Boolean),
      bookingdates: {
        checkin: expect.any(String),
        checkout: expect.any(String),
      },
      additionalneeds: expect.any(String),
    });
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

  test('filters booking IDs by check-in date', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const checkinFilter = new Date(
      `${bookingPayload.bookingdates.checkin}T00:00:00.000Z`,
    );
    checkinFilter.setUTCDate(checkinFilter.getUTCDate() - 1);

    const response = await bookingApi.getBookingIds({
      checkin: checkinFilter.toISOString().slice(0, 10),
    });

    expect(response.status()).toBe(200);
    expect(await response.json()).toContainEqual({
      bookingid: createdBookingId,
    });
  });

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

  test('returns JSON when XML is requested with the Accept header', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.getBookingIds({}, {
      Accept: 'application/xml',
    });

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toContainEqual({
      bookingid: createdBookingId,
    });
  });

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

  test('deletes a booking', async ({
    bookingApi,
    authToken,
    createdBookingId,
  }) => {
    const response = await bookingApi.deleteBooking(createdBookingId, authToken);

    expect(response.status()).toBe(201);
    expect((await bookingApi.getBooking(createdBookingId)).status()).toBe(404);
  });
});
