import { test as base, expect } from "@playwright/test";
import { newBooking } from "../test-data/bookings.js";
import { getToken, deleteBooking } from "../helpers/api-helpers.js";

export const test = base.extend({
  token: async ({ request }, use) => {
    await use(await getToken(request));
  },

  bookingId: async ({ request, token }, use) => {
    const response = await request.post("/booking", { data: newBooking });

    if (response.status() !== 200) {
      throw new Error(`Failed to book: ${response.status()}`);
    }
    const bookingId = (await response.json()).bookingid;
    await use(bookingId);

    await deleteBooking(request, bookingId, token);
  },
  createdIds: async ({ request, token }, use) => {
    const ids = [];
    await use(ids);
    for (const id of ids) {
      await deleteBooking(request, id, token);
    }
  },
});
export { expect };
