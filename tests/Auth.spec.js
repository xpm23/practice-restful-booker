import { test, expect } from "../fixtures/api-fixtures.js";
import { validUser, invalidUsers, invalidTypeUsers } from "../test-data/users.js";
import { errorMessages } from "../test-data/messages.js";

test.describe("Authentication", { tag: ["@auth", "@sprint-1"] }, () => {
  test(
    "AUTH-01 Valid user return 200 and token",
    { tag: "@smoke" },
    async ({ request }) => {
      const response = await request.post("/auth", { data: validUser });
      expect(response.status()).toBe(200);

      const body = await response.json();
      expect(typeof body.token).toBe("string");
      expect(body.token.length).toBeGreaterThan(0);
    },
  );
  for (const invalid of invalidUsers) {
    test(
      `AUTH-02-${invalid.key} invalid user returns 200 and no token`,
      { tag: "@validation" },
      async ({ request }) => {
        const response = await request.post("/auth", {
          data: { username: invalid.username, password: invalid.password },
        });
        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.reason).toBe(errorMessages.badCredentials);
        expect(body.token).toBeUndefined();
      },
    );
  }
  for (const invalid of invalidTypeUsers) {
    test(
      `AUTH-03-${invalid.key} Invalid input returns 200 and no token`,
      { tag: "@validation" },
      async ({ request }) => {
        const response = await request.post("/auth", {
          data: { username: invalid.username, password: invalid.password },
        });
        expect(response.status()).toBe(200);
        const body = await response.json();
        expect(body.reason).toBe(errorMessages.badCredentials);
        expect(body.token).toBeUndefined();
      },
    );
  }
});
