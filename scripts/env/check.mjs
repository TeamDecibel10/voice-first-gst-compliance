import { readFileSync, existsSync } from "node:fs";

const sample = readFileSync(".env.sample", "utf8");
const parsed = parse(sample);
const envPath = existsSync(".env") ? ".env" : ".env.sample";
const env = parse(readFileSync(envPath, "utf8"));

const sampleKeys = new Set(parsed.map((row) => row.key));
const envKeys = new Set(env.map((row) => row.key));
const missing = [...sampleKeys].filter((key) => !envKeys.has(key));
const extra = [...envKeys].filter((key) => !sampleKeys.has(key));
if (missing.length || extra.length) {
  console.error("Env keys do not match .env.sample");
  if (missing.length) console.error("Missing:", missing.join(", "));
  if (extra.length) console.error("Extra:", extra.join(", "));
  process.exit(1);
}

for (const row of parsed) {
  if (row.key.startsWith("EXPO_PUBLIC_") && row.tags.includes("SECRET")) {
    console.error(`${row.key} is public and tagged SECRET`);
    process.exit(1);
  }
}

console.log(`env:check passed (${envPath}, ${sampleKeys.size} variables)`);

function parse(text) {
  const rows = [];
  let tags = [];
  for (const line of text.split("\n")) {
    const comment = line.match(/^#\s*(.*)$/);
    if (comment) {
      const found = [...comment[1].matchAll(/\[(APP|FN|CLI|SECRET)\]/g)].map((match) => match[1]);
      if (found.length) tags = found;
      continue;
    }
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    rows.push({ key: match[1], value: match[2], tags });
    tags = [];
  }
  return rows;
}
