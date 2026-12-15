import { test, expect } from "../fixtures/api-fixtures.js";

test.describe("Health Check", () => {
  test(
    "PING-HEALTH-01 health check returns 201",
    { tag: ["@ping", "@smoke", "@sprint-1"] },
    async ({ request }) => {
      const response = await request.get("/ping");
      expect(response.status()).toBe(201);
    },
  );
});
