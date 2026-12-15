import { bugs } from "./bugs.js";
import { newBooking } from "./bookings.js";

// Query params for GET /booking. "params" = the query string we send.

// ===== Valid filters: the result must contain the newBooking id =====
export const bookingFilters = [
  { key: "firstname", params: { firstname: newBooking.firstname } },
  { key: "lastname", params: { lastname: newBooking.lastname } },
  {
    key: "firstLast",
    params: { firstname: newBooking.firstname, lastname: newBooking.lastname },
  },
  {
    key: "checkin",
    params: { checkin: newBooking.bookingdates.checkin },
    bug: bugs.checkinFilterExactDate,
  },
  { key: "checkout", params: { checkout: newBooking.bookingdates.checkout } },
  {
    key: "bothDates",
    params: {
      checkin: newBooking.bookingdates.checkin,
      checkout: newBooking.bookingdates.checkout,
    },
    bug: bugs.checkinFilterExactDate,
  },
  {
    key: "namesAndDates",
    params: {
      firstname: newBooking.firstname,
      lastname: newBooking.lastname,
      checkin: newBooking.bookingdates.checkin,
      checkout: newBooking.bookingdates.checkout,
    },
    bug: bugs.checkinFilterExactDate,
  },
];

// ===== Names that do not exist: expected [] with 200 =====
export const invalidBookingNameFilters = [
  { key: "firstnameNotExist", params: { firstname: "Notexistname" } },
  { key: "lastnameNotExist", params: { lastname: "Notexistname" } },
  {
    key: "bothNamesNotExist",
    params: { firstname: "Notexistname", lastname: "Notexistname" },
  },
];

// ===== Dates in a wrong format: expected 400 =====
export const invalidBookingDateFilters = [
  {
    key: "checkinIncorrectFormat",
    params: { checkin: "abc" },
    bug: bugs.invalidDateFilter500,
  },
  {
    key: "checkoutIncorrectFormat",
    params: { checkout: "abc" },
    bug: bugs.invalidDateFilter500,
  },
  {
    key: "bothDatesIncorrectFormat",
    params: { checkin: "abc", checkout: "abc" },
    bug: bugs.invalidDateFilter500,
  },
];

// ===== Checkout before checkin: no booking can match, expected [] with 200 =====
// Old dates on purpose: NOT newBooking dates, because the invalidBookings row
// "checkoutBeforeCheckin" creates a booking with those reversed dates.
export const reversedDatesFilter = {
  key: "checkoutBeforeCheckin",
  params: {
    checkin: "2013-02-23",
    checkout: "2013-02-22",
  },
};
