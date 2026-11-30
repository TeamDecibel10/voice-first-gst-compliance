import assert from "node:assert/strict";
import test from "node:test";
import { computeCmp08 } from "./composition.ts";
import { canTransition } from "./composition.ts";
import { checkGstin } from "./gstin.ts";
import { applyPurchase, applySale } from "./inventory.ts";
import { formatINR, roundRupee } from "./money.ts";
import { cmp08DueDate, periodKeyOf } from "./periods.ts";

test("formatINR uses Indian grouping", () => {
  assert.equal(formatINR(12345600), "₹1,23,456");
  assert.equal(formatINR(100), "₹1");
  assert.equal(formatINR(50), "₹0.50");
});

test("roundRupee rounds 50 paise up", () => {
  assert.equal(roundRupee(691225), 691200);
  assert.equal(roundRupee(691250), 691300);
});

test("composition worked example", () => {
  const result = computeCmp08({ saleTaxablePaise: 138245000, saleReturnTaxablePaise: 0 });
  assert.equal(result.cgstPaise, 691200);
  assert.equal(result.sgstPaise, 691200);
  assert.equal(result.totalPayablePaise, 1382400);
});

test("interest after the due date", () => {
  const result = computeCmp08(
    { saleTaxablePaise: 138245000, saleReturnTaxablePaise: 0 },
    "2026-04-23",
    "2026-04-18",
  );
  assert.ok(result.interestPaise > 0);
});

test("demo GSTIN checksum", () => {
  assert.equal(checkGstin("36BQKPR6243L1Z7").ok, true);
  assert.equal(checkGstin("36BQKPR6243L1Z8").ok, false);
});

test("period keys", () => {
  assert.equal(periodKeyOf("2026-01-15"), "2025-26-Q4");
  assert.equal(periodKeyOf("2026-11-28"), "2026-27-Q3");
  assert.equal(cmp08DueDate("2026-27-Q3"), "2027-01-18");
});

test("weighted average and sale cost", () => {
  const bought = applyPurchase(0, 0, 4, 1180);
  assert.equal(bought.avgCostPaise, 1180);
  const sold = applySale(bought.qty, bought.avgCostPaise, 1);
  assert.equal(sold.qty, 3);
  assert.equal(sold.cogsPaise, 1180);
});

test("return state machine rejects filing before payment", () => {
  assert.equal(canTransition("approved", "payment_pending"), true);
  assert.equal(canTransition("approved", "filed"), false);
  assert.equal(canTransition("payment_unconfirmed", "payment_pending"), false);
});
