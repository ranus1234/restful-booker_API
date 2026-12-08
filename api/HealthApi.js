export class HealthApi {
  constructor(request) {
    this.request = request;
  }

  checkHealth() {
    return this.request.get('/ping');
  }
}
