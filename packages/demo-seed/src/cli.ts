import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { calibration, generateShop } from "./generate.ts";

const to = process.argv.find((arg) => arg.startsWith("--to="))?.slice(5) ?? "2026-11-28";
const shop = generateShop("2026-01-01", to);
const out = resolve("apps/mobile/src/demo/decibel.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(shop));
const report = calibration(shop);
console.log(JSON.stringify(report, null, 2));
console.log(`items ${shop.items.length} txns ${shop.transactions.length} -> ${out}`);
