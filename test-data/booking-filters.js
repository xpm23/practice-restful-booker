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
  // newBooking checkin is 2026-12-16
  { key: "checkinDayBefore", params: { checkin: "2026-12-15" } },
  { key: "checkout", params: { checkout: newBooking.bookingdates.checkout } },
  {
    // newBooking checkout is 2026-12-19
    key: "checkoutDayBefore",
    params: { checkout: "2026-12-18" },
    bug: bugs.checkoutFilterReversed,
  },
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

// ===== Date filter one day later: the result must NOT contain the newBooking id =====
export const dayAfterFilters = [
  { key: "checkinDayAfter", params: { checkin: "2026-12-17" } },
  {
    key: "checkoutDayAfter",
    params: { checkout: "2026-12-20" },
    bug: bugs.checkoutFilterReversed,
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
