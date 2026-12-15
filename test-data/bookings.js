import { bugs } from "./bugs.js";

// ===== Valid booking (POST and the bookingId fixture) =====
export const newBooking = {
  firstname: "QA",
  lastname: "Test",
  totalprice: 123,
  depositpaid: false, // false on purpose: "no" saved as true must be visible
  bookingdates: {
    checkin: "2026-12-16",
    checkout: "2026-12-19",
  },
  additionalneeds: "Breakfast",
};

// ===== Full update (PUT): every field differs from newBooking =====
export const updatedBooking = {
  firstname: "QA1",
  lastname: "Testupdate",
  totalprice: 345,
  depositpaid: true,
  bookingdates: {
    checkin: "2026-12-17",
    checkout: "2026-12-20",
  },
  additionalneeds: "Free parking",
};

// ===== Partial update (PATCH) =====
// "data" = the body we send, "expected" = the full booking after the update
// (fields we did not send must not change)
const newDates = updatedBooking.bookingdates;
export const partialUpdates = [
  {
    key: "firstname",
    smoke: true,
    data: { firstname: updatedBooking.firstname },
    expected: { ...newBooking, firstname: updatedBooking.firstname },
  },
  {
    key: "lastname",
    data: { lastname: updatedBooking.lastname },
    expected: { ...newBooking, lastname: updatedBooking.lastname },
  },
  {
    key: "firstLast",
    data: {
      firstname: updatedBooking.firstname,
      lastname: updatedBooking.lastname,
    },
    expected: {
      ...newBooking,
      firstname: updatedBooking.firstname,
      lastname: updatedBooking.lastname,
    },
  },
  {
    key: "checkin",
    data: { bookingdates: { checkin: newDates.checkin } },
    bug: bugs.patchOneDate,
    expected: {
      ...newBooking,
      bookingdates: { ...newBooking.bookingdates, checkin: newDates.checkin },
    },
  },
  {
    key: "checkout",
    data: { bookingdates: { checkout: newDates.checkout } },
    bug: bugs.patchOneDate,
    expected: {
      ...newBooking,
      bookingdates: { ...newBooking.bookingdates, checkout: newDates.checkout },
    },
  },
  {
    key: "bothDates",
    data: { bookingdates: newDates },
    expected: { ...newBooking, bookingdates: newDates },
  },
  {
    key: "namesAndDates",
    data: {
      firstname: updatedBooking.firstname,
      lastname: updatedBooking.lastname,
      bookingdates: newDates,
    },
    expected: {
      ...newBooking,
      firstname: updatedBooking.firstname,
      lastname: updatedBooking.lastname,
      bookingdates: newDates,
    },
  },
  {
    key: "additionalneeds",
    data: { additionalneeds: updatedBooking.additionalneeds },
    expected: {
      ...newBooking,
      additionalneeds: updatedBooking.additionalneeds,
    },
  },
];
