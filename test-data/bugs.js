// Known API bugs, used with test.fail(condition, bug).
// One text per bug: the same bug always has the same text in the report.
// Each text says the status we really get, so a change in the error is easy to see.
export const bugs = {
  checkinFilterExactDate: "API bug: checkin filter excludes the exact date",
  checkoutFilterReversed:
    "API bug: checkout filter returns earlier dates instead of later dates",
  invalidDateFilter500:
    "API bug: invalid date filter returns 500 instead of 400",
  missingField500: "API bug: missing required field returns 500 instead of 400",
  missingAdditionalneeds200:
    "API bug: missing additionalneeds returns 200 instead of 400",
  nameAsNumber500: "API bug: name as number returns 500 instead of 400",
  invalidData200: "API bug: invalid data returns 200 instead of 400",
  invalidDataSaved: "API bug: invalid data is saved to the booking",
  invalidId405: "API bug: invalid id returns 405 instead of 404",
  invalidIdSuffix200:
    "API bug: extra text after a valid id returns 200 instead of 404",
  patchOneDate:
    "API bug: PATCH with one date replaces bookingdates and the other date becomes 0NaN-aN-aN",
};
