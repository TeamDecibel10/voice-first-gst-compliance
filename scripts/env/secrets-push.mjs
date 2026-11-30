import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const envName = process.argv.find((arg) => arg.startsWith("--env="))?.slice(6) ?? "development";
const file = envName === "development" ? ".env" : `.env.${envName}`;
if (!existsSync(file)) {
  console.error(`Missing ${file}`);
  process.exit(1);
}

const lines = readFileSync(file, "utf8")
  .split("\n")
  .filter((line) => /^[A-Z0-9_]+=/.test(line))
  .filter((line) => !line.startsWith("SUPABASE_"))
  .filter((line) => !line.startsWith("EXPO_PUBLIC_"));

console.log(`Would push ${lines.length} function variables from ${file}. Names starting with SUPABASE_ are skipped.`);
const supabase = spawnSync("supabase", ["--version"], { encoding: "utf8" });
if (supabase.status !== 0) {
  console.log("Supabase CLI is not installed. Install it, then run: supabase secrets set --env-file supabase/functions/.env");
  process.exit(0);
}
console.log("Run pnpm env:sync first, then: supabase secrets set --env-file supabase/functions/.env");
