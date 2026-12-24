import { test, expect } from "../fixtures/api-fixtures.js";
import { newBooking } from "../test-data/bookings.js";
import {
  invalidIds,
  invalidIdSuffixes,
} from "../test-data/invalid-bookings.js";

test.describe("Get Booking", { tag: ["@getbooking", "@sprint-1"] }, () => {
  test(
    "BOOK-GET-01 /booking/:id with valid id returns booking detail and 200",
    { tag: "@smoke" },
    async ({ request, bookingId }) => {
      const response = await request.get(`/booking/${bookingId}`);
      expect(response.headers()["content-type"]).toContain("application/json");
      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body).toEqual(newBooking);
    },
  );
  for (const invalid of invalidIds) {
    test(
      `BOOK-GET-02-${invalid.key} /booking/:id with invalid booking id returns 404`,
      { tag: "@validation" },
      async ({ request }) => {
        const response = await request.get(`/booking/${invalid.id}`);
        expect(response.status()).toBe(404);
      },
    );
  }

  for (const invalid of invalidIdSuffixes) {
    test(
      `BOOK-GET-03-${invalid.key} /booking/:id with invalid suffixes returns 404`,
      {
        tag: "@edge",
      },
      async ({ request, bookingId }) => {
        test.fail(!!invalid.bug, invalid.bug);
        const response = await request.get(
          `/booking/${bookingId}${invalid.suffix}`,
        );
        expect(response.status()).toBe(404);
      },
    );
  }
});
