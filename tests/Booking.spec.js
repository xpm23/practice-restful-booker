import { test, expect } from "../fixtures/api-fixtures.js";
import {
  newBooking,
  updatedBooking,
  partialUpdates,
} from "../test-data/bookings.js";
import {
  bookingFilters,
  invalidBookingNameFilters,
  invalidBookingDateFilters,
  reversedDatesFilter,
} from "../test-data/booking-filters.js";
import {
  invalidIds,
  invalidIdSuffixes,
  missingFieldBookings,
  invalidBookings,
} from "../test-data/invalid-bookings.js";
import {
  basicAuth,
  invalidBasicAuth,
  invalidToken,
} from "../test-data/users.js";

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

  test(
    "BOOK-LIST-05 /booking with checkout date before checkin returns [] with 200",
    { tag: "@edge" },
    async ({ request }) => {
      const response = await request.get("/booking", {
        params: reversedDatesFilter.params,
      });
      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(body.length).toBe(0);
    },
  );
});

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
        const response = await request.get(
          `/booking/${bookingId}/${invalid.suffix}`,
        );
        expect(response.status()).toBe(404);
      },
    );
  }
});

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
