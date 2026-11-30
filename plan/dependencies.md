# Services to register

Accounts and keys the app needs. Put every value in the repo-root `.env` (copy from `.env.sample`). Then run `pnpm env:sync`. Server secrets also go out with `pnpm secrets:push`. Do not commit `.env`.

Phone OTP is also pasted into the Supabase dashboard (Authentication → Phone), because Supabase sends the SMS. Email login is sent by Supabase Auth. This plan has no separate mail company and no mail variables.

A blank API key skips that provider. The shop can still type, and replies stay as text.

**No keys at all is a supported run.** `docker compose up --build` serves the web app on port 3000. Login and sign-up stay off. **Try demo** opens Decibel Electronics from `apps/mobile/src/demo/decibel.json`. Supabase is required only for real accounts. The rows below are what you register when you want those accounts, live voice, and bill reading.

While developing, set `EXPO_PUBLIC_SHOW_HANDSHAKE_PANEL=true` and open `/dev/handshake`. Empty variables show as not configured. Filled ones get a small connection check. The judge image sets this flag to `false`.

## Required for the working app

| Company | Service | What is needed? | Where to update |
|---|---|---|---|
| Supabase | Project, database, storage, Edge Functions | Project URL and the publishable (anon) key | `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL` |
| Supabase | Same project | Project ref, database password, personal access token (for migrations and deploys) | `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `SUPABASE_ACCESS_TOKEN` |
| Supabase | Same project | Service-role key. Scripts only. Never put this in the app. | `SUPABASE_SERVICE_ROLE_KEY` |
| Supabase | Auth, email login | Turn on email sign-up. No extra key. For reliable production mail, set custom SMTP in the Supabase dashboard (Authentication → SMTP). There is no mail variable in `.env`. | Supabase dashboard |
| Supabase | Auth, phone OTP | Phone provider set to Twilio, using the Twilio values below | Supabase dashboard, and `SMS_PROVIDER=twilio` |
| Twilio | Programmable SMS | Account SID, auth token, and a Messaging Service SID | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_MESSAGE_SERVICE_SID` |
| Google (AI Studio) | Gemini, listening | Same API key as the other Gemini rows, plus a speech-to-text model id that accepts audio. Hindi and Telugu included. This only turns voice into text. | `GEMINI_API_KEY`, `GEMINI_MODEL_STT` |
| Google (AI Studio) | Gemini, understanding | API key, plus the chat model id you will use | `GEMINI_API_KEY`, `GEMINI_MODEL_CHAT` |
| Google (AI Studio) | Gemini, bill reading | Same API key, plus a vision model id that accepts images and PDFs | `GEMINI_MODEL_VISION` |
| Google (AI Studio) | Gemini, spoken replies | Same API key, a speech model id, one female voice name (default), and one male voice name | `GEMINI_MODEL_TTS`, `GEMINI_TTS_VOICE_FEMALE`, `GEMINI_TTS_VOICE_MALE` |
| Google (AI Studio) | Gemini, GST knowledge search | Same API key, plus an embedding model that can output 1536 numbers | `GEMINI_MODEL_EMBED`, `EMBEDDING_DIMENSIONS=1536` |
| Your own pages | Terms, privacy, support | Public URLs and a support email shown on sign-up | `EXPO_PUBLIC_TERMS_URL`, `EXPO_PUBLIC_PRIVACY_URL`, `EXPO_PUBLIC_SUPPORT_EMAIL` |

## Values you create yourself (no company)

| Company | Service | What is needed? | Where to update |
|---|---|---|---|
| — | Encrypt PAN, phone, and bank details | A random 32-byte key: `openssl rand -base64 32` | `PII_ENCRYPTION_KEY` |
| — | Let only cron jobs call scheduled functions | A long random string | `CRON_SECRET` |
| — | Sign short-lived spoken-reply audio links | A random 32-byte key: `openssl rand -base64 32` | `TTS_SIGNING_SECRET` |
| — | Demo shop | No account and no key. The shop is the committed file `apps/mobile/src/demo/decibel.json`. | Nothing. **Try demo** loads that file. |

## So one provider outage does not stop the feature

Leave these empty and the app still listens, understands and speaks with Google. Fill them if you want the backups in plan section 6.2. Listening fallback order is Wispr Flow, then Sarvam, then typing.

| Company | Service | What is needed? | Where to update |
|---|---|---|---|
| Wispr Flow | Listening fallback 1 | API key from [platform.wisprflow.ai](https://platform.wisprflow.ai). Wispr is not issuing keys to new organisations, so leave this empty unless you already have one. It only turns voice into text. | `WISPR_API_KEY`, `WISPR_BASE_URL` |
| Sarvam | Listening fallback 2, and optional Indic spoken replies | API key, speech-to-text model, speech model, speaker name. Empty key skips Sarvam. | `SARVAM_API_KEY`, `SARVAM_MODEL_STT`, `SARVAM_MODEL_TTS`, `SARVAM_TTS_SPEAKER` |
| OpenAI | Backup chat, bills, spoken replies, and embeddings | API key and one model id per job. The embedding model must output 1536 numbers. Not in the speech-to-text chain. | `OPENAI_API_KEY`, `OPENAI_MODEL_CHAT`, `OPENAI_MODEL_VISION`, `OPENAI_MODEL_TTS`, `OPENAI_TTS_VOICE`, `OPENAI_MODEL_EMBED` |
| Anthropic | Backup chat and bill reading only | API key, chat model id, vision model id | `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL_CHAT`, `ANTHROPIC_MODEL_VISION` |

## Needed to ship and to see crashes

The shop flow runs without these. Builds and crash reports do not.

| Company | Service | What is needed? | Where to update |
|---|---|---|---|
| Expo | EAS builds | Project id from `eas init`, and an access token for CI | `EAS_PROJECT_ID`, `EXPO_TOKEN` |
| Apple | App Store | Apple Developer account, only when you submit the iOS app | Expo / EAS submit, not `.env` |
| Google | Play Store | Play Console account, only when you submit the Android app | Expo / EAS submit, not `.env` |
| Sentry | Crash reports | App DSN, Edge Function DSN, and an auth token for source maps. Leave the DSNs empty to turn reporting off. | `EXPO_PUBLIC_SENTRY_DSN`, `SENTRY_DSN_FUNCTIONS`, `SENTRY_AUTH_TOKEN` |

## Not part of this version

Do not register these yet. The demo files GST and pays tax inside a mock. A real shop is guided to the GST portal.

| Company | Service | What is needed? | Where to update |
|---|---|---|---|
| A GST Suvidha Provider | Real filing to the GST portal | Base URL, client id, client secret, API key. Only after `GST_PROVIDER_MODE=gsp`. | `GSP_BASE_URL`, `GSP_CLIENT_ID`, `GSP_CLIENT_SECRET`, `GSP_API_KEY` |
| A payment gateway (not chosen) | Real GST challan payment | Key id, key secret, webhook secret. Only after `PAYMENT_PROVIDER` is no longer `mock`. | `PAYMENT_GATEWAY_KEY_ID`, `PAYMENT_GATEWAY_KEY_SECRET`, `PAYMENT_WEBHOOK_SECRET` |
| Expo | Push notifications | Access token. Push is later. v1 uses on-device reminders and the in-app inbox. | `EXPO_PUSH_ACCESS_TOKEN` |
