/** The only file that reads EXPO_PUBLIC_* . Access must stay static so Expo can inline it. */

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

function filled(value: string): boolean {
  return value.trim().length > 0 && !value.includes("REPLACE_ME") && !value.includes("your-project-ref");
}

export const config = {
  appEnv: process.env.EXPO_PUBLIC_APP_ENV ?? "development",
  supabaseUrl,
  supabaseKey,
  functionsUrl: process.env.EXPO_PUBLIC_FUNCTIONS_URL ?? "",
  scheme: process.env.EXPO_PUBLIC_APP_SCHEME ?? "gstassist",
  webUrl: process.env.EXPO_PUBLIC_WEB_URL ?? "",
  defaultLanguage: process.env.EXPO_PUBLIC_DEFAULT_LANGUAGE ?? "en",
  demoEnabled: (process.env.EXPO_PUBLIC_DEMO_ENABLED ?? "true") !== "false",
  showTestPanel: process.env.EXPO_PUBLIC_SHOW_TEST_PANEL === "true",
  showHandshake: process.env.EXPO_PUBLIC_SHOW_HANDSHAKE_PANEL === "true",
  termsUrl: process.env.EXPO_PUBLIC_TERMS_URL ?? "",
  privacyUrl: process.env.EXPO_PUBLIC_PRIVACY_URL ?? "",
  supportEmail: process.env.EXPO_PUBLIC_SUPPORT_EMAIL ?? "",
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? "",
  voiceMaxSeconds: Number(process.env.EXPO_PUBLIC_VOICE_MAX_SECONDS ?? "60"),
  undoSeconds: Number(process.env.EXPO_PUBLIC_UNDO_SECONDS ?? "10"),
  maxLocalNotifications: Number(process.env.EXPO_PUBLIC_MAX_LOCAL_NOTIFICATIONS ?? "50"),
  supabaseConfigured: filled(supabaseUrl) && filled(supabaseKey),
  handshakeUrl: "http://127.0.0.1:8787/dev/handshake",
};
