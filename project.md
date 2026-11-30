# GST Assist technical note

This note is for someone joining the build. The product rules live in `plan/plan.md`.

## User flow

```mermaid
flowchart TD
  welcome[Welcome]
  demo[Try demo]
  login[Log in or sign up]
  home[Home]
  record[Sale or purchase form]
  stock[Stock]
  gst[GST practice filing]
  welcome -->|no Supabase keys| demo
  welcome -->|Supabase configured| login
  demo --> home
  login --> home
  home --> record
  record --> stock
  home --> gst
```

Welcome checks the public Supabase URL and key. Empty or placeholder values keep Log in and Sign up disabled, and the screen offers the demo. Try demo copies the bundled shop onto the device. A signed-in shop, once Supabase is configured, uses the database instead. Filing in the demo is practice only and is labelled as such.

## App flow

```mermaid
flowchart LR
  screen[Screen]
  repo[Shop repository]
  json[decibel.json on the device]
  db[Supabase RPCs]
  chain[Model chain]
  forms[Typed forms]
  screen --> repo
  repo --> json
  repo --> db
  screen --> chain
  chain --> forms
```

Screens talk to one shop repository. The demo repository reads and writes the local JSON copy. A signed-in repository will call the database functions. The microphone opens Decibel. With no speech or vision key, Decibel uses the scripted parser and the bundled sample bills, then falls back to the typed form. A configured provider would sit in front of that same confirm step.

## Backend flow

```mermaid
flowchart TD
  edge[Edge Functions]
  rpc[Postgres RPCs]
  storage[Private storage]
  providers[Gemini then fallbacks]
  cron[Reminder and cleanup cron]
  handshake[Local handshake route]
  edge --> rpc
  edge --> storage
  edge --> providers
  cron --> rpc
```

Edge Functions will call Postgres functions, storage, and the provider adapters. Gemini is first. OpenAI, Anthropic, Wispr, and Sarvam are backups. Cron will create reminders and delete old audio. The handshake route runs only on the developer machine, reads the root `.env`, and is removed from the Docker image. The phone shows the result and never the key.
