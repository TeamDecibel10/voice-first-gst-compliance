import assert from "node:assert/strict";
import test from "node:test";
import { amountToWords, parseIndianAmount } from "./numbers.ts";

test("parses Hindi amount phrases and plain figures", () => {
  assert.equal(parseIndianAmount("saade aath hazaar"), 8500);
  assert.equal(parseIndianAmount("dedh lakh"), 150000);
  assert.equal(parseIndianAmount("dhai sau"), 250);
  assert.equal(parseIndianAmount("sava do hazaar"), 2250);
  assert.equal(parseIndianAmount("paune teen hazaar"), 2750);
  assert.equal(parseIndianAmount("do lakh"), 200000);
  assert.equal(parseIndianAmount("saade chhattis hazaar"), 36500);
  assert.equal(parseIndianAmount("70 hazaar"), 70000);
  assert.equal(parseIndianAmount("16,000"), 16000);
  assert.equal(parseIndianAmount("₹4,850"), 4850);
  assert.equal(parseIndianAmount("ఎనిమిది వేల ఐదు వందలు"), 8500);
  assert.equal(parseIndianAmount("లక్షన్నర"), 150000);
  assert.equal(parseIndianAmount("రెండున్నర వేలు"), 2500);
  assert.equal(parseIndianAmount("౧౭౯౪౭"), 17947);
});

test("reads amounts back in English, Hindi and Telugu", () => {
  assert.equal(amountToWords(850000, "en"), "eight thousand five hundred rupees");
  assert.equal(amountToWords(850000, "hi"), "आठ हज़ार पाँच सौ रुपये");
  assert.equal(amountToWords(850000, "te"), "ఎనిమిది వేలు ఐదు వందలు రూపాయలు");
});
