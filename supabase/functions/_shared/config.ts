const names = ["APP_ENV", "BUSINESS_TIMEZONE_DEFAULT", "LOG_LEVEL"] as const;

export function loadConfig(): { appEnv: string; timezone: string; logLevel: string } {
  for (const name of names) {
    const value = Deno.env.get(name);
    if (!value) throw new Error(`Missing environment variable ${name}`);
  }
  return Object.freeze({
    appEnv: Deno.env.get("APP_ENV") ?? "",
    timezone: Deno.env.get("BUSINESS_TIMEZONE_DEFAULT") ?? "Asia/Kolkata",
    logLevel: Deno.env.get("LOG_LEVEL") ?? "info",
  });
}
