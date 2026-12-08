function payloadFromEnv(variableName, fallback) {
  const value = process.env[variableName];
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    throw new Error(`${variableName} must contain valid JSON`, { cause: error });
  }
}

export const bookingPayload = payloadFromEnv('BOOKING_PAYLOAD_JSON', {
  firstname: 'Jim',
  lastname: 'Brown',
  totalprice: 111,
  depositpaid: true,
  bookingdates: {
    checkin: '2025-01-01',
    checkout: '2025-01-05',
  },
  additionalneeds: 'Breakfast',
});

export const updatedBookingPayload = payloadFromEnv(
  'BOOKING_UPDATE_PAYLOAD_JSON',
  {
    firstname: 'James',
    lastname: 'Brown',
    totalprice: 222,
    depositpaid: false,
    bookingdates: {
      checkin: '2025-02-01',
      checkout: '2025-02-10',
    },
    additionalneeds: 'Lunch',
  },
);

export const partialBookingPayload = payloadFromEnv(
  'BOOKING_PATCH_PAYLOAD_JSON',
  {
    firstname: 'Jamie',
    additionalneeds: 'Late checkout',
  },
);
