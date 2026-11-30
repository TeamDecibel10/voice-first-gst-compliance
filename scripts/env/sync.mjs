import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";

if (!existsSync(".env")) {
  console.log("No .env file. Copy .env.sample to .env before syncing local values.");
  process.exit(0);
}

const rows = [];
let tags = [];
for (const line of readFileSync(".env", "utf8").split("\n")) {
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

const appLines = rows.filter((row) => row.key.startsWith("EXPO_PUBLIC_")).map((row) => `${row.key}=${row.value}`);
const fnLines = rows.filter((row) => row.tags.includes("FN")).map((row) => `${row.key}=${row.value}`);

mkdirSync("supabase/functions", { recursive: true });
writeFileSync("apps/mobile/.env", appLines.join("\n") + "\n");
writeFileSync("supabase/functions/.env", fnLines.join("\n") + "\n");
console.log(`env:sync wrote ${appLines.length} app variables and ${fnLines.length} function variables`);
