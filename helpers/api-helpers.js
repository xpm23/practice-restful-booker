import { validUser } from "../test-data/users.js";

export async function getToken(request) {
  const response = await request.post("/auth", {
    data: validUser,
  });
  if (!response.ok()) {
    throw new Error(`Auth request failed: ${response.status()}`);
  }
  const body = await response.json();
  if (!body.token) {
    throw new Error(`Login failed: ${JSON.stringify(body)}`);
  }
  return body.token;
}

export async function deleteBooking(request, bookingId, token) {
  const authToken = token ?? (await getToken(request));
  const response = await request.delete(`/booking/${bookingId}`, {
    headers: { Cookie: `token=${authToken}` },
  });

  // 201 = deleted, 404/405 = already gone (for example, BOOK-DEL-01 deleted it)
  const alreadyGone = [404, 405].includes(response.status());
  if (!response.ok() && !alreadyGone) {
    throw new Error(
      `Failed to delete booking ${bookingId}: ${response.status()}`,
    );
  }
}

