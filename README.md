# Restful Booker API tests

Playwright API tests (JavaScript, ES modules) for the public [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) API.

## Setup

1. Install Node.js 20.12 or newer (the config uses `process.loadEnvFile`).
2. Install packages:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in the values:
   ```
   BASE_URL=https://restful-booker.herokuapp.com
   ADMIN_USERNAME=...
   ADMIN_PASSWORD=...
   ```
   `.env` is not committed. If a value is missing, the run stops with a clear error.

No browsers are needed: all tests use the `request` fixture.

## How to run

| Goal                            | Command                                                     |
| ------------------------------- | ----------------------------------------------------------- |
| Daily run (HTML report only)    | `npx playwright test` (the same as `npm test`)              |
| One tag                         | `npx playwright test --grep @smoke`                         |
| Save a sprint report            | `SPRINT=sprint-2 npx playwright test --grep @sprint-2`      |
| Save the full regression report | `SPRINT=full-suite npx playwright test`                     |
| Open the last HTML report       | `npx playwright show-report` (the same as `npm run report`) |

With `SPRINT` set, results are also saved to `reports/<SPRINT>/results.json`.

## Structure

```
.github/workflows/   CI (values come from GitHub secrets)
fixtures/
  api-fixtures.js    Custom test + expect: token, bookingId, createdIds (with cleanup)
helpers/
  api-helpers.js     getToken, deleteBooking (used by the fixtures)
test-data/
  bookings.js        Valid booking, full update (PUT), partial updates (PATCH)
  booking-filters.js Query params for GET /booking (valid and invalid)
  invalid-bookings.js Invalid ids, missing fields, invalid bodies
  users.js           Valid user (from .env), invalid users, tokens, Basic auth headers
  messages.js        Expected API texts
  bugs.js            Known API bug texts, used with test.fail()
tests/
  Auth.spec.js       POST /auth
  GetBookingIds.spec.js         GET /booking
  GetBooking.spec.js            GET /booking/:id
  CreateBooking.spec.js         POST /booking
  UpdateBooking.spec.js         PUT /booking/:id
  PartialUpdateBooking.spec.js  PATCH /booking/:id
  DeleteBooking.spec.js         DELETE /booking/:id
  Ping.spec.js       GET /ping
reports/             Saved results.json per sprint and full suite
```

## Conventions

- **Test IDs:** `<FEATURE>-<GROUP>-<NN>`, for example `BOOK-PUT-03`. Loop tests add the data key: `BOOK-GET-02-nonExist`. IDs are locked after they are used in a report: never renumber them.
- **Data keys:** every data row has a short camelCase `key`. The same key is used in the test ID.
- **Tags:** `@smoke`, `@validation`, `@edge`, `@auth`, feature tags (`@getbooking`, `@createbooking`, ...) and sprint tags (`@sprint-1`, `@sprint-2`).
- **Known bugs:** marked ONLY on the data row, never in the spec. The `bug` field holds a text from `test-data/bugs.js`:
  - a text, when the list is used by one method: `test.fail(!!item.bug, item.bug)`
  - an object per method, when several methods use the list (`{ put, patch, delete }`): `test.fail(!!item.bug?.put, item.bug?.put)`

  When the bug is fixed, the test reports "passed unexpectedly", so remove the `bug` field.

- **Data fields:** `params` = query string, `data` = request body (the same names as Playwright's request options).
- **Cleanup:** tests that create bookings push the id to `createdIds`. The `bookingId` fixture deletes its own booking.

## CI

GitHub Actions runs the tests on every push and pull request to `main`/`master`. You can also start a run by hand: `Actions → Playwright Tests → Run workflow`.

Before the first run, add these repository secrets in Settings → Secrets and variables → Actions: `BASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`
