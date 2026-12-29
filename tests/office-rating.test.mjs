import test from "node:test";
import assert from "node:assert/strict";
import { isPopular, parseRating } from "../src/types/officeRating.ts";

test("only an explicit popular flag enables the badge", () => {
  for (const value of [true, 1, "1", "true"]) assert.equal(isPopular(value), true);
  for (const value of [false, 0, "0", "false", "", null, undefined, 2]) {
    assert.equal(isPopular(value), false);
  }
});

test("ratings accept JSON numbers and decimal strings on a five-point scale", () => {
  assert.equal(parseRating(0), 0);
  assert.equal(parseRating("4.80"), 4.8);
  assert.equal(parseRating(3.75), 3.8);
  assert.equal(parseRating("5.0"), 5);
});

test("missing and invalid ratings stay unrated, including out-of-range values before rounding", () => {
  for (const value of [null, undefined, "", "  ", "4/5", "0x4", true, NaN, Infinity, -0.01, "5.01"]) {
    assert.equal(parseRating(value), null);
  }
});
