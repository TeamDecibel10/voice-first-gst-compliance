import assert from "node:assert/strict";
import test from "node:test";
import { computeGstr3b, summarizeGstr1 } from "./regular.ts";

const sale = {
  taxablePaise: 100000,
  cgstPaise: 9000,
  sgstPaise: 9000,
  igstPaise: 0,
  interstate: false,
  b2b: true,
  hsn: "85171300",
};

test("GSTR-1 splits B2B and B2CS", () => {
  const summary = summarizeGstr1([
    sale,
    { ...sale, b2b: false, hsn: "85183000", taxablePaise: 20000, cgstPaise: 1800, sgstPaise: 1800 },
  ]);
  assert.equal(summary.b2bCount, 1);
  assert.equal(summary.b2bTaxablePaise, 100000);
  assert.equal(summary.b2csTaxablePaise, 20000);
  assert.equal(summary.hsn.length, 2);
});

test("GSTR-3B uses input credit before cash", () => {
  const result = computeGstr3b([sale], { cgstPaise: 5000, sgstPaise: 5000, igstPaise: 0 });
  assert.equal(result.netCgstPaise, 4000);
  assert.equal(result.netSgstPaise, 4000);
  assert.equal(result.netPayablePaise, 8000);
  assert.equal(result.itcUsedPaise, 10000);
});
