import { test, expect } from "../fixtures/api-fixtures.js";
import { invalidIds } from "../test-data/invalid-bookings.js";
import {
  basicAuth,
  invalidBasicAuth,
  invalidToken,
} from "../test-data/users.js";

test.describe(
  "Delete Booking",
  { tag: ["@deletebooking", "@sprint-2"] },
  () => {
    test(
      "BOOK-DEL-01 /booking/:id with valid id returns 201 and booking is gone",
      { tag: "@smoke" },
      async ({ request, bookingId, token }) => {
        const response = await request.delete(`/booking/${bookingId}`, {
          headers: { Cookie: `token=${token}` },
        });
        expect(response.status()).toBe(201);

        const check = await request.get(`/booking/${bookingId}`);
        expect(check.status()).toBe(404);
      },
    );

    for (const invalid of invalidIds) {
      test(
        `BOOK-DEL-02-${invalid.key} /booking/:id with invalid Id returns 404`,
        { tag: "@validation" },
        async ({ request, token }) => {
          test.fail(!!invalid.bug?.delete, invalid.bug?.delete);
          const response = await request.delete(`/booking/${invalid.id}`, {
            headers: { Cookie: `token=${token}` },
          });
          expect(response.status()).toBe(404);
        },
      );
    }

    test(
      "BOOK-DEL-03 /booking/:id with missing token returns 403",
      { tag: "@validation" },
      async ({ request, bookingId }) => {
        const response = await request.delete(`/booking/${bookingId}`);
        expect(response.status()).toBe(403);

        const check = await request.get(`/booking/${bookingId}`);
        expect(check.status()).toBe(200);
      },
    );

    test(
      "BOOK-DEL-04 /booking/:id with invalid token returns 403",
      { tag: "@validation" },
      async ({ request, bookingId }) => {
        const response = await request.delete(`/booking/${bookingId}`, {
          headers: { Cookie: `token=${invalidToken}` },
        });
        expect(response.status()).toBe(403);
        const check = await request.get(`/booking/${bookingId}`);
        expect(check.status()).toBe(200);
      },
    );

    test(
      "BOOK-DEL-05 /booking/:id with valid Basic auth returns 201 and booking is gone",
      { tag: "@auth" },
      async ({ request, bookingId }) => {
        const response = await request.delete(`/booking/${bookingId}`, {
          headers: { Authorization: basicAuth },
        });
        expect(response.status()).toBe(201);

        const check = await request.get(`/booking/${bookingId}`);
        expect(check.status()).toBe(404);
      },
    );

    test(
      "BOOK-DEL-06 /booking/:id with invalid Basic auth returns 403",
      { tag: "@validation" },
      async ({ request, bookingId }) => {
        const response = await request.delete(`/booking/${bookingId}`, {
          headers: { Authorization: invalidBasicAuth },
        });
        expect(response.status()).toBe(403);

        const check = await request.get(`/booking/${bookingId}`);
        expect(check.status()).toBe(200);
      },
    );
  },
);
