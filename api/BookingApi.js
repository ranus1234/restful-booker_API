export class BookingApi {
  constructor(request) {
    this.request = request;
  }

  getBookingIds(params = {}, headers = {}) {
    return this.request.get('/booking', { params, headers });
  }

  getBooking(id) {
    return this.request.get(`/booking/${id}`);
  }

  createBooking(payload) {
    return this.request.post('/booking', { data: payload });
  }

  updateBooking(id, payload, token) {
    return this.request.put(`/booking/${id}`, {
      data: payload,
      headers: this.authHeaders(token),
    });
  }

  partialUpdateBooking(id, payload, token) {
    return this.request.patch(`/booking/${id}`, {
      data: payload,
      headers: this.authHeaders(token),
    });
  }

  deleteBooking(id, token) {
    return this.request.delete(`/booking/${id}`, {
      headers: this.authHeaders(token),
    });
  }

  authHeaders(token) {
    return token ? { Cookie: `token=${token}` } : {};
  }
}
