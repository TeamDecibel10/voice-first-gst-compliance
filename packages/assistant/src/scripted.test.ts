import assert from "node:assert/strict";
import test from "node:test";
import { parseUtterance } from "./scripted.ts";
import { searchKnowledge } from "./knowledge.ts";
import { sampleBill } from "./bills.ts";

const intent = (text: string) => parseUtterance(text)[0]?.intent;

test("golden utterances keep their intents", () => {
  assert.equal(intent("Sold 2 boAt earphones for 760 cash"), "sale");
  assert.equal(intent("Aaj 3 Philips bulb beche, 330 rupaye"), "sale");
  assert.equal(intent("आज दो सैमसंग A17 बेचे, साढ़े छत्तीस हज़ार में, UPI से"), "sale");
  assert.equal(intent("రెండు ఛార్జర్లు అమ్మాను, వెయ్యి రూపాయలు"), "sale");
  assert.equal(intent("Deccan Telecom se 5 Redmi 15 liye, bill 70 hazaar ka"), "purchase");
  assert.equal(intent("Rent 16,000 diya"), "expense");
  assert.equal(intent("Paid electricity bill 4,850"), "expense");
  assert.equal(intent("Last sale delete karo"), "void_last_sale");
  assert.equal(intent("ఈ రోజు ఎంత అమ్మాను?"), "sales");
  assert.equal(intent("How much did I sell this month?"), "sales");
  assert.equal(intent("Is mahine ka profit batao"), "profit");
  assert.equal(intent("Samsung A17 kitne bache hain?"), "stock_item");
  assert.equal(intent("Which items are running low?"), "stock_low");
  assert.equal(intent("Mera GST kab bharna hai?"), "gst");
  assert.equal(intent("ఈ quarter GST ఎంత కట్టాలి?"), "gst");
  assert.equal(intent("Composition mein dusre state mein bech sakta hoon?"), "knowledge");
  assert.equal(intent("Prepare my GST return"), "prepare_return");
  assert.equal(intent("Remind me to pay rent on the 5th every month"), "reminder");
  assert.equal(intent("Mark 1 Philips bulb as damaged"), "adjust");
  assert.equal(parseUtterance("Sold groceries for 8,500 and bought stock for 4,000").length, 2);
  const bundle = parseUtterance("Sold one Redmi Note 14 with a tempered glass and back cover for 17,947 by UPI")[0];
  assert.equal(bundle?.intent, "sale");
  if (bundle?.intent === "sale") {
    assert.equal(bundle.lines.length, 3);
    assert.equal(bundle.rupees, 17947);
    assert.equal(bundle.mode, "upi");
  }
});

test("knowledge returns a citation for an inter-state question", () => {
  const hits = searchKnowledge("Composition mein dusre state mein bech sakta hoon?");
  assert.equal(hits[0]?.id, "interstate-sale");
  assert.ok(hits[0]?.sourceUrl.startsWith("https://"));
});

test("sample bills cover the walkthrough cases", () => {
  assert.equal(sampleBill("handwritten-te")?.outcome, "purchase");
  assert.equal(sampleBill("einvoice-dta")?.questions.length, 0);
  assert.equal(sampleBill("blurry")?.outcome, "retake");
  assert.equal(sampleBill("duplicate")?.outcome, "duplicate");
});
