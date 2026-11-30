# GST Assist

A voice-first GST assistant for a small shop. One Expo app for Android, iOS, and the web. A demo shop runs with no keys. Supabase is used only when it is configured.

This app is for Android and iOS, and it also runs on the web. For the hackathon evaluation, the Docker command builds and serves the web app by default.

## Docker

Run this first. It builds the web app and serves it on port 3000 with no secrets. Log in and sign up stay off. **Try demo** opens Decibel Electronics.

```bash
docker compose up --build
docker compose down
```

## Setup

```bash
pnpm install
cp .env.sample .env
pnpm env:check
pnpm env:sync
```

`pnpm env:check` checks that `.env` matches `.env.sample`. `pnpm env:sync` copies public variables into `apps/mobile/.env` and server variables into `supabase/functions/.env`.

## Local app

```bash
pnpm dev
```

Starts the Expo app and the local handshake server. The handshake screen is at `/dev/handshake` only when `EXPO_PUBLIC_SHOW_HANDSHAKE_PANEL=true`.

```bash
pnpm -C apps/mobile run web
pnpm -C apps/mobile run android
pnpm -C apps/mobile run ios
pnpm -C apps/mobile exec expo start --clear
```

## Web export

```bash
pnpm -C apps/mobile run export:web
node scripts/serve-web.mjs apps/mobile/dist
```

The export is a single-page web build. Refreshing any route still returns the app.

## Android

```bash
eas build -p android --profile preview
eas build -p android --profile production
```

`preview` writes an installable APK. `production` writes the store build. EAS profiles are added when the store build is prepared.

## iOS

```bash
eas build -p ios --profile preview
eas build -p ios --profile production
```

A Mac and an Apple account are required to install the app on a phone.

## EAS

```bash
eas login
eas init
eas build
eas submit -p android
eas submit -p ios
```

`-p` chooses android or ios. `--profile` chooses preview or production.

## Database

```bash
supabase db push
```

This needs the Supabase keys in `.env`. The SQL files in `supabase/migrations` can be written before those keys exist. The demo shop does not use the database. It is the file `apps/mobile/src/demo/decibel.json`.

Every variable is listed in `.env.sample`. Do not commit `.env`.

## What this build includes

Foundation, the local Decibel demo, manual records, stock, insights, and composition GST. The microphone opens a scripted assistant (type the words when no speech key is set). Sample bills open the review screen. Set up my shop walks through onboarding on this device. Regular GSTR-1 and GSTR-3B figures are on the GST tab as a labelled sample.
