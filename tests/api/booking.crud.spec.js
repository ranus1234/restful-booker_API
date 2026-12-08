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
    await expect(response.json()).resolves.toEqual(bookingPayload);
  });

  test('lists booking IDs without filters', async ({
    bookingApi,
    createdBookingId,
  }) => {
    const response = await bookingApi.getBookingIds();

    expect(response.status()).toBe(200);
    const bookings = await response.json();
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
