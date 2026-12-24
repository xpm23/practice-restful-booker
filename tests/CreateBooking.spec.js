import { test, expect } from "../fixtures/api-fixtures.js";
import { newBooking } from "../test-data/bookings.js";
import {
  missingFieldBookings,
  invalidBookings,
} from "../test-data/invalid-bookings.js";

test.describe(
  "Create Booking",
  { tag: ["@createbooking", "@sprint-2"] },
  () => {
    test(
      "BOOK-POST-01 /booking with all fields returns correct data and 200",
      {
        tag: "@smoke",
      },
      async ({ request, createdIds }) => {
        const response = await request.post("/booking", { data: newBooking });
        expect(response.headers()["content-type"]).toContain(
          "application/json",
        );
        expect(response.status()).toBe(200);

        const body = await response.json();

        createdIds.push(body.bookingid);

        expect(typeof body.bookingid).toBe("number");
        expect(body.booking).toEqual(newBooking);
      },
    );

    for (const item of missingFieldBookings) {
      test(
        `BOOK-POST-02-${item.key} /booking with missing required fields returns 400`,
        { tag: "@validation" },
        async ({ request, createdIds }) => {
          test.fail(!!item.bug, item.bug);
          const response = await request.post("/booking", { data: item.data });
          if (response.ok()) {
            createdIds.push((await response.json()).bookingid);
          }
          expect(response.status()).toBe(400);
        },
      );
    }

    for (const item of invalidBookings) {
      test(
        `BOOK-POST-03-${item.key} /booking with invalid input returns 400`,
        { tag: "@validation" },
        async ({ request, createdIds }) => {
          test.fail(!!item.bug?.post, item.bug?.post);
          const response = await request.post("/booking", { data: item.data });
          if (response.ok()) {
            createdIds.push((await response.json()).bookingid);
          }
          expect(response.status()).toBe(400);
        },
      );
    }
  },
);
