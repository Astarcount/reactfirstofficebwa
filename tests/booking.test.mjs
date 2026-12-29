import test from "node:test";
import assert from "node:assert/strict";
import {
  bookingDetailsSchema,
  bookingSchema,
  bookingToday,
  createBookingQuote,
  viewBookingSchema,
} from "../src/types/validationBooking.ts";

const office = { id: 7, name: "Office A", duration: 5, price: "1000000.00" };
const order = {
  name: "Pembeli Uji",
  phone_number: "081234567890",
  started_at: bookingToday(),
  office_space_id: office.id,
  total_amount: 999800,
};

test("both code limits give the same payable amount at checkout and lookup", (t) => {
  for (const [random, expectedCode] of [[0, 100], [0.999999, 999]]) {
    const rng = t.mock.method(Math, "random", () => random);
    const quote = createBookingQuote(office);
    rng.mock.restore();
    assert.equal(quote.uniqueCode, expectedCode);
    assert.equal(quote.totalAmount, Number(office.price) - expectedCode);
    const body = bookingSchema.parse({ ...order, total_amount: quote.totalAmount, uniqueCode: 999 });
    assert.deepEqual(Object.keys(body).sort(), Object.keys(order).sort());
    const result = bookingDetailsSchema.parse({
      ...body,
      total_amount: String(body.total_amount),
      booking_trx_id: "FO1234",
      duration: office.duration,
      ended_at: "2035-01-06",
      is_paid: "0",
      office,
    });
    assert.equal(result.total_amount, quote.totalAmount);
    assert.equal(result.is_paid, false);
  }
});

test("a quote requires an available office and a positive integer remainder", () => {
  for (const fields of [{ is_open: false }, { is_full_booked: 1 }, { price: 100 }, { price: 300.5 }]) {
    assert.throws(() => createBookingQuote({ ...office, ...fields }));
  }
  assert.equal(createBookingQuote({ ...office, price: 101 }).totalAmount, 1);
});

test("store rejects invalid fields before a request is sent", () => {
  for (const fields of [
    { name: " " }, { name: "a".repeat(256) }, { started_at: "2000-01-01" },
    { started_at: "2031-02-29" }, { phone_number: "12345678" },
    { phone_number: "012345678901234" }, { phone_number: "0812-345-6789" },
    { office_space_id: 0.5 }, { total_amount: 0 }, { total_amount: 100.2 },
    { total_amount: undefined },
  ]) {
    assert.equal(bookingSchema.safeParse({ ...order, ...fields }).success, false, JSON.stringify(fields));
  }
});

test("local and international phone numbers remain strings for both endpoints", () => {
  for (const phone_number of ["081234567890", "6281234567890", "+6281234567890"]) {
    const body = bookingSchema.parse({ ...order, phone_number: " " + phone_number + " " });
    assert.equal(body.phone_number, phone_number);
    const lookup = viewBookingSchema.parse({ ...body, booking_trx_id: " FO1234 " });
    assert.deepEqual(lookup, { phone_number, booking_trx_id: "FO1234" });
  }
});
