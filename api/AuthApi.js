export class AuthApi {
  constructor(request) {
    this.request = request;
  }

  createToken(credentials) {
    const options = credentials === undefined ? {} : { data: credentials };
    return this.request.post('/auth', options);
  }
}
