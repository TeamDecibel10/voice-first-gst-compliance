import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";

const port = 8787;
const env = existsSync(".env") ? readEnv(".env") : readEnv(".env.sample");

const rows = [
  row("App services", "Supabase app", ["EXPO_PUBLIC_SUPABASE_URL", "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY"], "Real login. Try demo still works without it."),
  row("App services", "Supabase admin", ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"], "Migrations and scripts. The phone never uses this key."),
  row("App services", "Twilio", ["TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_MESSAGE_SERVICE_SID"], "Phone OTP. Email login still works if this is empty."),
  row("App services", "Sentry", ["EXPO_PUBLIC_SENTRY_DSN"], "Crash reports. The shop works when this is empty."),
  row("Primary", "Listening", ["GEMINI_API_KEY", "GEMINI_MODEL_STT"], "Turns speech into text. If this is off, the user types."),
  row("Primary", "Understanding", ["GEMINI_API_KEY", "GEMINI_MODEL_CHAT"], "Decides the shop action. Forms still work."),
  row("Primary", "Bill reading", ["GEMINI_API_KEY", "GEMINI_MODEL_VISION"], "Reads a photo or PDF. The manual bill form still works."),
  row("Primary", "Speaking", ["GEMINI_API_KEY", "GEMINI_MODEL_TTS"], "Speaks the reply. Text still shows."),
  row("Primary", "GST search", ["GEMINI_API_KEY", "GEMINI_MODEL_EMBED"], "Finds GST notes. Shop numbers still work."),
  row("Fallback 1", "Listening", ["WISPR_API_KEY"], "Used only if Gemini listening fails."),
  row("Fallback 1", "Understanding", ["OPENAI_API_KEY", "OPENAI_MODEL_CHAT"], "Backup brain."),
  row("Fallback 1", "Bill reading", ["OPENAI_API_KEY", "OPENAI_MODEL_VISION"], "Backup bill reader."),
  row("Fallback 1", "Speaking", ["OPENAI_API_KEY", "OPENAI_MODEL_TTS"], "Backup voice."),
  row("Fallback 1", "GST search", ["OPENAI_API_KEY", "OPENAI_MODEL_EMBED"], "Backup search."),
  row("Fallback 2", "Listening", ["SARVAM_API_KEY", "SARVAM_MODEL_STT"], "Used after Gemini and Wispr."),
  row("Fallback 2", "Understanding", ["ANTHROPIC_API_KEY", "ANTHROPIC_MODEL_CHAT"], "Backup brain after OpenAI."),
  row("Fallback 2", "Bill reading", ["ANTHROPIC_API_KEY", "ANTHROPIC_MODEL_VISION"], "Backup reader after OpenAI."),
  row("Fallback 2", "Indic speaking", ["SARVAM_API_KEY", "SARVAM_MODEL_TTS"], "Backup voice for Telugu."),
];

createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  if (req.url !== "/dev/handshake") {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ rows }));
}).listen(port, "127.0.0.1", () => {
  console.log(`Handshake server on http://127.0.0.1:${port}/dev/handshake`);
});

function readEnv(file) {
  const map = {};
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) map[match[1]] = match[2];
  }
  return map;
}

function configured(name) {
  const value = (env[name] ?? "").trim();
  return value.length > 0 && !value.includes("REPLACE") && !value.includes("your-project-ref") && !value.includes("example.com");
}

function row(group, name, keys, info) {
  const missing = keys.filter((key) => !configured(key));
  if (missing.length === keys.length) return { group, name, state: "Not configured", detail: "", info };
  if (missing.length > 0) return { group, name, state: "Incomplete", detail: missing.join(", "), info };
  return { group, name, state: "Reachable", detail: "Values are set. No live call is made from this check yet.", info };
}
