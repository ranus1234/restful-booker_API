# Restful-Booker API tests

Playwright API test suite for the public [Restful-Booker](https://restful-booker.herokuapp.com) sandbox.

## Setup

Requires Node.js 20+.

```bash
npm ci
```

No browsers are needed (API tests only).

## Run

```bash
npm test                                   # all tests
npx playwright test tests/api/auth.spec.js # one file
npx playwright test -g "check-in"          # by title
npm run test:report                        # open the last HTML report
```

## Configuration (environment variables)

| Variable | Default | Purpose |
| --- | --- | --- |
| `BASE_URL` | `https://restful-booker.herokuapp.com` | API under test |
| `ADMIN_USER` / `ADMIN_PASS` | public demo credentials (`admin` / `password123`) | Used to obtain an auth token |
| `BOOKING_PAYLOAD_JSON`, `BOOKING_UPDATE_PAYLOAD_JSON`, `BOOKING_PATCH_PAYLOAD_JSON` | built-in sample data | Override test data with JSON |

## Project layout

```
api/        thin request wrappers (no assertions)
config/     environment config
data/       test data
fixtures/   Playwright fixtures: API clients, auth token, booking setup/teardown
tests/api/  specs - all assertions live here
```

## Known defects

The API has bugs. Tests for them assert the **correct** behaviour and are marked
with `defect('BUG-…')` + `expectKnownDefect()` (see `tests/support/knownDefect.js`).
They carry the `@known-defect` tag and a report annotation with the bug ID
(`npx playwright test --grep @known-defect` runs only these). While the bug
exists the test passes as a documented defect; once the API is fixed it **fails**,
which is the signal to remove the marker. Only a failed *assertion* counts as the
bug: network errors, timeouts and fixture failures still fail the test.

| ID | Endpoint | Actual behaviour | Expected |
| --- | --- | --- | --- |
| BUG-AUTH-01 | `POST /auth` | Wrong username/password returns **200** `{"reason":"Bad credentials"}` | 401 |
| BUG-AUTH-02 | `POST /auth` | Empty object, missing username, missing password, or no body also return **200** | 400 |
| BUG-BOOK-01 | `POST /booking` | `{}` or an empty body returns **500** Internal Server Error | 400 with validation message |
| BUG-BOOK-02 | `POST /booking` | No validation: `totalprice:"abc"` is stored as `null`, `checkin:"nope"` as `"0NaN-aN-aN"`, `depositpaid:"maybe"` as `true`, numeric `additionalneeds` accepted, checkout before checkin accepted, negative price accepted | 400 |
| BUG-BOOK-03 | `PUT`/`DELETE /booking/:id` | Non-existent or already-deleted booking returns **405** | 404 |
| BUG-BOOK-04 | `GET /booking?checkin=` | Filter is exclusive (`checkin > date`); docs say "greater than or equal". `checkout` is inclusive, so the two filters are inconsistent | `>=` |
| BUG-GEN-01 | `GET /ping` | Returns **201** Created | 200 |
| BUG-GEN-02 | `DELETE /booking/:id` | Returns **201** with body `Created` | 200 or 204 |
| BUG-GEN-03 | `GET /booking` | `Accept: application/xml` is ignored; JSON returned | XML or 406 |

## CI

`.github/workflows/api-tests.yml` runs on push/PR to `main` and manually
(`workflow_dispatch`): `npm ci` → `npm test` (1 retry on CI) → uploads the
`playwright-report` artifact. Optionally set repo variable `BASE_URL` and
secrets `ADMIN_USER` / `ADMIN_PASS`; unset values fall back to the defaults above.

Note: the sandbox is a shared public server and can be slow or reset at any time.
