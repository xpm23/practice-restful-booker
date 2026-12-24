import { test, expect } from "../fixtures/api-fixtures.js";
import {
  newBooking,
  updatedBooking,
  partialUpdates,
} from "../test-data/bookings.js";
import { invalidIds, invalidBookings } from "../test-data/invalid-bookings.js";
import {
  basicAuth,
  invalidBasicAuth,
  invalidToken,
} from "../test-data/users.js";

test.describe(
  "Partial Update Booking",
  { tag: ["@updatebooking", "@sprint-2"] },
  () => {
    for (const item of partialUpdates) {
      test(
        `BOOK-PATCH-01-${item.key} /booking/:id with partial updates returns 200 and updated data`,
        { tag: item.smoke ? "@smoke" : [] },
        async ({ request, token, bookingId }) => {
          test.fail(!!item.bug, item.bug);
          const response = await request.patch(`/booking/${bookingId}`, {
            data: item.data,
            headers: { Cookie: `token=${token}` },
          });
          expect(response.status()).toBe(200);

          const body = await response.json();
          expect(body).toEqual(item.expected);

          // The new data is really saved
          const check = await request.get(`/booking/${bookingId}`);
          expect(await check.json()).toEqual(item.expected);
        },
      );
    }

    for (const invalid of invalidIds) {
      test(
        `BOOK-PATCH-02-${invalid.key} /booking/:id with invalid id returns 404`,
        {
          tag: "@validation",
        },
        async ({ request, token }) => {
          test.fail(!!invalid.bug?.patch, invalid.bug?.patch);
          const response = await request.patch(`/booking/${invalid.id}`, {
            data: updatedBooking,
            headers: { Cookie: `token=${token}` },
          });
          expect(response.status()).toBe(404);
        },
      );
    }

    for (const item of invalidBookings) {
      test(
        `BOOK-PATCH-03-${item.key} /booking/:id with invalid input returns 400`,
        {
          tag: "@validation",
        },
        async ({ request, bookingId, token }) => {
          test.fail(!!item.bug?.patch, item.bug?.patch);
          const response = await request.patch(`/booking/${bookingId}`, {
            data: item.data,
            headers: { Cookie: `token=${token}` },
          });
          expect(response.status()).toBe(400);
        },
      );
    }

    for (const item of invalidBookings) {
      test(
        `BOOK-PATCH-08-${item.key} /booking/:id with invalid input does not change the booking`,
        { tag: "@validation" },
        async ({ request, bookingId, token }) => {
          test.fail(!!item.bug?.patchSaved, item.bug?.patchSaved);
          await request.patch(`/booking/${bookingId}`, {
            data: item.data,
            headers: { Cookie: `token=${token}` },
          });

          const check = await request.get(`/booking/${bookingId}`);
          expect(await check.json()).toEqual(newBooking);
        },
      );
    }

    test(
      "BOOK-PATCH-04 /booking/:id with missing token returns 403",
      {
        tag: "@validation",
      },
      async ({ request, bookingId }) => {
        const response = await request.patch(`/booking/${bookingId}`, {
          data: updatedBooking,
        });
        expect(response.status()).toBe(403);
        const check = await request.get(`/booking/${bookingId}`);
        expect(await check.json()).toEqual(newBooking);
      },
    );

    test(
      "BOOK-PATCH-05 /booking/:id with invalid token returns 403",
      {
        tag: "@validation",
      },
      async ({ request, bookingId }) => {
        const response = await request.patch(`/booking/${bookingId}`, {
          data: updatedBooking,
          headers: { Cookie: `token=${invalidToken}` },
        });
        expect(response.status()).toBe(403);
        const check = await request.get(`/booking/${bookingId}`);
        expect(await check.json()).toEqual(newBooking);
      },
    );

    test(
      "BOOK-PATCH-06 /booking/:id with valid Basic auth returns 200 and updated data",
      { tag: "@auth" },
      async ({ request, bookingId }) => {
        const response = await request.patch(`/booking/${bookingId}`, {
          data: { firstname: updatedBooking.firstname },
          headers: { Authorization: basicAuth },
        });
        expect(response.status()).toBe(200);
        expect(await response.json()).toEqual({
          ...newBooking,
          firstname: updatedBooking.firstname,
        });
      },
    );

    test(
      "BOOK-PATCH-07 /booking/:id with invalid Basic auth returns 403",
      { tag: "@validation" },
      async ({ request, bookingId }) => {
        const response = await request.patch(`/booking/${bookingId}`, {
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
