import { test, expect } from "../fixtures/api-fixtures.js";
import { newBooking, updatedBooking } from "../test-data/bookings.js";
import {
  invalidIds,
  missingFieldUpdates,
  invalidBookings,
} from "../test-data/invalid-bookings.js";
import {
  basicAuth,
  invalidBasicAuth,
  invalidToken,
} from "../test-data/users.js";

test.describe(
  "Update Booking",
  { tag: ["@updatebooking", "@sprint-2"] },
  () => {
    test(
      "BOOK-PUT-01 /booking/:id with valid id returns 200 and updated data",
      { tag: "@smoke" },
      async ({ request, bookingId, token }) => {
        const response = await request.put(`/booking/${bookingId}`, {
          data: updatedBooking,
          headers: { Cookie: `token=${token}` },
        });
        expect(response.headers()["content-type"]).toContain(
          "application/json",
        );
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body).toEqual(updatedBooking);

        // The new data is really saved
        const check = await request.get(`/booking/${bookingId}`);
        expect(await check.json()).toEqual(updatedBooking);
      },
    );

    for (const invalid of invalidIds) {
      test(
        `BOOK-PUT-02-${invalid.key} /booking/:id with invalid id returns 404`,
        { tag: "@validation" },
        async ({ request, token }) => {
          test.fail(!!invalid.bug?.put, invalid.bug?.put);
          const response = await request.put(`/booking/${invalid.id}`, {
            data: updatedBooking,
            headers: { Cookie: `token=${token}` },
          });
          expect(response.status()).toBe(404);
        },
      );
    }

    for (const item of invalidBookings) {
      test(
        `BOOK-PUT-03-${item.key} /booking/:id with invalid fields returns 400`,
        {
          tag: "@validation",
        },
        async ({ request, bookingId, token }) => {
          test.fail(!!item.bug?.put, item.bug?.put);
          const response = await request.put(`/booking/${bookingId}`, {
            data: item.data,
            headers: { Cookie: `token=${token}` },
          });
          expect(response.status()).toBe(400);
        },
      );
    }

    for (const item of invalidBookings) {
      test(
        `BOOK-PUT-08-${item.key} /booking/:id with invalid fields does not change the booking`,
        { tag: "@validation" },
        async ({ request, bookingId, token }) => {
          test.fail(!!item.bug?.putSaved, item.bug?.putSaved);
          await request.put(`/booking/${bookingId}`, {
            data: item.data,
            headers: { Cookie: `token=${token}` },
          });

          const check = await request.get(`/booking/${bookingId}`);
          expect(await check.json()).toEqual(newBooking);
        },
      );
    }

    for (const item of missingFieldUpdates) {
      test(
        `BOOK-PUT-09-${item.key} /booking/:id with missing required fields returns 400`,
        { tag: "@validation" },
        async ({ request, bookingId, token }) => {
          test.fail(!!item.bug, item.bug);
          const response = await request.put(`/booking/${bookingId}`, {
            data: item.data,
            headers: { Cookie: `token=${token}` },
          });
          expect(response.status()).toBe(400);

          const check = await request.get(`/booking/${bookingId}`);
          expect(await check.json()).toEqual(newBooking);
        },
      );
    }

    test(
      "BOOK-PUT-04 /booking/:id with missing token returns 403",
      { tag: "@validation" },
      async ({ request, bookingId }) => {
        const response = await request.put(`/booking/${bookingId}`, {
          data: updatedBooking,
        });
        expect(response.status()).toBe(403);

        const check = await request.get(`/booking/${bookingId}`);
        expect(await check.json()).toEqual(newBooking);
      },
    );

    test(
      "BOOK-PUT-05 /booking/:id with invalid token returns 403",
      { tag: "@validation" },
      async ({ request, bookingId }) => {
        const response = await request.put(`/booking/${bookingId}`, {
          data: updatedBooking,
          headers: { Cookie: `token=${invalidToken}` },
        });
        expect(response.status()).toBe(403);

        const check = await request.get(`/booking/${bookingId}`);
        expect(await check.json()).toEqual(newBooking);
      },
    );

    test(
      "BOOK-PUT-06 /booking/:id with valid Basic auth returns 200 and updated data",
      { tag: "@auth" },
      async ({ request, bookingId }) => {
        const response = await request.put(`/booking/${bookingId}`, {
          data: updatedBooking,
          headers: { Authorization: basicAuth },
        });
        expect(response.status()).toBe(200);
        expect(await response.json()).toEqual(updatedBooking);
      },
    );

    test(
      "BOOK-PUT-07 /booking/:id with invalid Basic auth returns 403",
      { tag: "@validation" },
      async ({ request, bookingId }) => {
        const response = await request.put(`/booking/${bookingId}`, {
          data: updatedBooking,
          headers: { Authorization: invalidBasicAuth },
        });
        expect(response.status()).toBe(403);

        const check = await request.get(`/booking/${bookingId}`);
        expect(await check.json()).toEqual(newBooking);
      },
    );
  },
);
