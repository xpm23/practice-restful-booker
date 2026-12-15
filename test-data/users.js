export const validUser = {
  username: process.env.ADMIN_USERNAME,
  password: process.env.ADMIN_PASSWORD,
};

export const invalidUsers = [
  { key: "wrongPassword", username: validUser.username, password: "wrongpass" },
  { key: "wrongUsername", username: "notadmin", password: validUser.password },
  { key: "emptyUsername", username: "", password: validUser.password },
  { key: "emptyPassword", username: validUser.username, password: "" },
  { key: "emptyBoth", username: "", password: "" },
  { key: "missingBoth" }, // no username and no password: the API returns the same result
];
export const invalidTypeUsers = [
  { key: "usernameNumber", username: 123, password: validUser.password },
  { key: "passwordBoolean", username: validUser.username, password: true },
  { key: "nullBoth", username: null, password: null },
  { key: "usernameArray", username: [validUser.username], password: validUser.password },
];
// Basic auth = "Basic " + base64 of "username:password"
export const basicAuth = `Basic ${Buffer.from(
  `${validUser.username}:${validUser.password}`,
).toString("base64")}`;
export const invalidBasicAuth = `Basic ${Buffer.from("wrongname:wrongpass").toString("base64")}`;

export const invalidToken = "123";
