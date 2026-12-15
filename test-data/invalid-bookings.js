import { bugs } from "./bugs.js";
import { newBooking } from "./bookings.js";

// Bug rule: "bug" is a text when the list is used by ONE method,
// and an object per method ({ put, patch, ... }) when several methods use it.

// ===== Invalid booking ids (GET, PUT, PATCH, DELETE): expected 404 =====
// GET returns 404 (no bug). PUT/PATCH/DELETE return 405.
const invalidIdBugs = {
  put: bugs.invalidId405,
  patch: bugs.invalidId405,
  delete: bugs.invalidId405,
};
export const invalidIds = [
  { key: "nonExist", id: 99999, bug: invalidIdBugs },
  { key: "notNumber", id: "abc", bug: invalidIdBugs },
  { key: "lettersThenNumber", id: "a123", bug: invalidIdBugs },
  { key: "negative", id: -1, bug: invalidIdBugs },
];

// ===== Extra text after a valid id (GET): expected 404 =====
export const invalidIdSuffixes = [
  { key: "numberThenLetters", suffix: "abc" },
  { key: "decimal", suffix: ".5" },
];

// ===== Missing required fields (POST): expected 400 =====
const requiredFields = [
  "firstname",
  "lastname",
  "totalprice",
  "depositpaid",
  "bookingdates",
];
export const missingFieldBookings = [
  ...requiredFields.map((field) => {
    const { [field]: removed, ...rest } = newBooking;
    return { key: field, data: rest, bug: bugs.missingField500 };
  }),
  { key: "allFields", data: {}, bug: bugs.missingField500 },
];

// ===== Invalid body (POST, PUT, PATCH): expected 400 and nothing saved =====
// Known bugs (results of the live API):
// post/put/patch = the status bug, putSaved/patchSaved = the invalid data is saved
const invalidDataBugs = {
  post: bugs.invalidData200,
  put: bugs.invalidData200,
  patch: bugs.invalidData200,
  putSaved: bugs.invalidDataSaved,
  patchSaved: bugs.invalidDataSaved,
};
// POST/PUT return 500 and save nothing; PATCH returns 200 and saves the number
const nameAsNumberBugs = {
  post: bugs.nameAsNumber500,
  put: bugs.nameAsNumber500,
  patch: bugs.invalidData200,
  patchSaved: bugs.invalidDataSaved,
};

export const invalidBookings = [
  // wrong type
  {
    key: "totalpriceString",
    data: { ...newBooking, totalprice: "abc" },
    bug: invalidDataBugs,
  },
  {
    // The API saves any non-empty string as true: "no" becomes "paid".
    // newBooking has false, so PUT-08/PATCH-08 can see this change.
    key: "depositpaidString",
    data: { ...newBooking, depositpaid: "no" },
    bug: invalidDataBugs,
  },
  {
    key: "firstnameNumber",
    data: { ...newBooking, firstname: 123 },
    bug: nameAsNumberBugs,
  },
  {
    key: "lastnameNumber",
    data: { ...newBooking, lastname: 123 },
    bug: nameAsNumberBugs,
  },

  // invalid value
  {
    key: "negativeTotalprice",
    data: { ...newBooking, totalprice: -1 },
    bug: invalidDataBugs,
  },
  {
    key: "emptyFirstname",
    data: { ...newBooking, firstname: "" },
    bug: invalidDataBugs,
  },
  {
    key: "checkinWrongFormat",
    data: {
      ...newBooking,
      bookingdates: {
        checkin: "abc",
        checkout: newBooking.bookingdates.checkout,
      },
    },
    bug: invalidDataBugs,
  },
  {
    key: "checkoutWrongFormat",
    data: {
      ...newBooking,
      bookingdates: { checkin: newBooking.bookingdates.checkin, checkout: 123 },
    },
    bug: invalidDataBugs,
  },
  {
    key: "checkoutBeforeCheckin",
    data: {
      ...newBooking,
      bookingdates: {
        checkin: newBooking.bookingdates.checkout,
        checkout: newBooking.bookingdates.checkin,
      },
    },
    bug: invalidDataBugs,
  },
];
