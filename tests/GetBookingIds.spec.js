import { test, expect } from "../fixtures/api-fixtures.js";
import {
  bookingFilters,
  dayAfterFilters,
  invalidBookingNameFilters,
  invalidBookingDateFilters,
} from "../test-data/booking-filters.js";

test.describe("Get BookingIds", { tag: ["@getbooking", "@sprint-1"] }, () => {
  test(
    "BOOK-LIST-01 /booking returns all bookings with 200",
    {
      tag: "@smoke",
    },
    async ({ request }) => {
      const response = await request.get("/booking");
      expect(response.headers()["content-type"]).toContain("application/json");
      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body.length).toBeGreaterThan(0);
      expect(typeof body[0].bookingid).toBe("number");
    },
  );

  for (const param of bookingFilters) {
    test(`BOOK-LIST-02-${param.key} /booking with filter returns bookings with 200`, async ({
      request,
      bookingId,
    }) => {
      test.fail(!!param.bug, param.bug);
      const response = await request.get("/booking", { params: param.params });
      expect(response.status()).toBe(200);

      const body = await response.json();
      const id = body.map((item) => item.bookingid);
      expect(id).toContain(bookingId);
    });
  }

  for (const param of invalidBookingNameFilters) {
    test(
      `BOOK-LIST-03-${param.key} /booking with invalid name filters returns [] with 200`,
      {
        tag: "@validation",
      },
      async ({ request }) => {
        const response = await request.get("/booking", {
          params: param.params,
        });
        expect(response.status()).toBe(200);

        const body = await response.json();
        expect(body).toEqual([]);
      },
    );
  }
  for (const param of invalidBookingDateFilters) {
    test(
      `BOOK-LIST-04-${param.key} /booking with invalid date filter returns 400`,
      {
        tag: "@validation",
      },
      async ({ request }) => {
        test.fail(!!param.bug, param.bug);
        const response = await request.get("/booking", {
          params: param.params,
        });
        expect(response.status()).toBe(400);
      },
    );
  }

  for (const param of dayAfterFilters) {
    test(
      `BOOK-LIST-06-${param.key} /booking with a later date does not return the booking`,
      { tag: "@edge" },
      async ({ request, bookingId }) => {
        test.fail(!!param.bug, param.bug);
        const response = await request.get("/booking", {
          params: param.params,
        });
        expect(response.status()).toBe(200);

        const body = await response.json();
        const ids = body.map((item) => item.bookingid);
        expect(ids).not.toContain(bookingId);
      },
    );
  }
});
