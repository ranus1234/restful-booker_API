import { test, expect } from '../../fixtures/index.js';
import {
  bookingPayload,
  partialBookingPayload,
} from '../../data/bookingData.js';
import { defect, expectKnownDefect } from '../support/knownDefect.js';

// The API wrongly accepts some invalid bookings; remove them from the shared server.
async function removeIfCreated(bookingApi, response, token) {
  if (response.ok()) {
    const { bookingid } = await response.json();
    await bookingApi.deleteBooking(bookingid, token);
  }
}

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

  // Buffers are sent byte-for-byte, so these really are invalid JSON on the wire.
  const malformedBodies = {
    'garbage text': '{ invalid json',
    'truncated object': '{"firstname":"Jim"',
    'trailing comma': '{"firstname":"Jim",}',
  };

  for (const [name, rawBody] of Object.entries(malformedBodies)) {
    test(`rejects malformed JSON (${name})`, async ({ bookingApi }) => {
      const response = await bookingApi.createBooking(Buffer.from(rawBody));

      expect(response.status()).toBe(400);
    });
  }

  test(
    'rejects a request with an empty body',
    defect('BUG-BOOK-01', 'POST /booking with no body returns 500 instead of 400'),
    async ({ bookingApi }) => {
      const response = await bookingApi.createBooking(Buffer.alloc(0));

      await expectKnownDefect('BUG-BOOK-01', () => {
        expect(response.status()).toBe(400);
      });
    },
  );

  test(
    'rejects a booking with missing required fields',
    defect('BUG-BOOK-01', 'POST /booking with {} returns 500 instead of 400'),
    async ({ bookingApi }) => {
      const response = await bookingApi.createBooking({});

      await expectKnownDefect('BUG-BOOK-01', () => {
        expect(response.status()).toBe(400);
      });
    },
  );

  test(
    'rejects a booking with invalid field types and dates',
    defect('BUG-BOOK-02', 'no validation: "abc" price -> null, "nope" date -> "0NaN-aN-aN"'),
    async ({ bookingApi, authToken }) => {
      const response = await bookingApi.createBooking({
        ...bookingPayload,
        totalprice: 'abc',
        bookingdates: { checkin: 'nope', checkout: bookingPayload.bookingdates.checkout },
      });
      await removeIfCreated(bookingApi, response, authToken);

      await expectKnownDefect('BUG-BOOK-02', () => {
        expect(response.status()).toBe(400);
      });
    },
  );

  test(
    'rejects a booking whose check-out is before check-in',
    defect('BUG-BOOK-02', 'no validation: checkout before checkin is accepted'),
    async ({ bookingApi, authToken }) => {
      const response = await bookingApi.createBooking({
        ...bookingPayload,
        bookingdates: { checkin: '2025-03-10', checkout: '2025-03-01' },
      });
      await removeIfCreated(bookingApi, response, authToken);

      await expectKnownDefect('BUG-BOOK-02', () => {
        expect(response.status()).toBe(400);
      });
    },
  );

  test(
    'returns 404 when updating a booking that does not exist',
    defect('BUG-BOOK-03', 'PUT on a missing booking returns 405 instead of 404'),
    async ({ bookingApi, authToken }) => {
      const response = await bookingApi.updateBooking(999999999, bookingPayload, authToken);

      await expectKnownDefect('BUG-BOOK-03', () => {
        expect(response.status()).toBe(404);
      });
    },
  );

  test(
    'returns 404 when deleting a booking that does not exist',
    defect('BUG-BOOK-03', 'DELETE on a missing booking returns 405 instead of 404'),
    async ({ bookingApi, authToken }) => {
      const response = await bookingApi.deleteBooking(999999999, authToken);

      await expectKnownDefect('BUG-BOOK-03', () => {
        expect(response.status()).toBe(404);
      });
    },
  );
});
