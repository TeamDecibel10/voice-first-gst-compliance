# Tech Stack --- AI-Powered GST Compliance Platform

**Status:** Proposed implementation baseline\
**Product direction:** Voice-driven GST compliance, with AI-assisted
preparation and explicit human authorization before filing.\
**Architecture principle:** Keep business capabilities independent of
Supabase and any single AI provider so the platform can evolve without a
costly rewrite.

------------------------------------------------------------------------

## 1. Architecture at a glance

  -----------------------------------------------------------------------
  Area                    Technology              Primary responsibility
  ----------------------- ----------------------- -----------------------
  Mobile application      React Native +          Android/iOS customer
                          TypeScript + Expo       experience

  Navigation              Expo Router             File-based navigation
                                                  and deep links

  UI and forms            React Native            Accessible screens,
                          components; React Hook  input handling and
                          Form + Zod where useful client-side validation

  Server-state            TanStack Query          Fetching, caching,
                                                  retries and mutation
                                                  state

  Local UI state          Zustand (only where     Lightweight transient
                          needed)                 app state

  Backend platform        Supabase                Managed PostgreSQL,
                                                  Auth, Storage, Realtime
                                                  if needed

  Server-side workflows   TypeScript Supabase     Secure business
                          Edge Functions          operations,
                                                  integrations and
                                                  orchestration

  Database                PostgreSQL              Tenant data,
                                                  transactional records
                                                  and audit trail

  Vector retrieval        pgvector                GST knowledge retrieval
                                                  (RAG)

  Scheduled jobs          Supabase Cron +         Due-date checks and
                          scheduled Edge          regulatory-source
                          Functions               polling

  AI orchestration        Provider-neutral        Tool routing,
                          TypeScript              structured extraction
                          orchestration layer     and assistant responses
                          calling model APIs      

  LLMs                    Current OpenAI GPT      Conversation,
                          models selected by task reasoning, extraction
                                                  and summarization

  Speech-to-text          Whisper or current      Voice commands and
                          supported speech        dictated information
                          transcription model     

  Text-to-speech          OpenAI TTS or another   Spoken responses
                          replaceable TTS         
                          provider                

  Document storage        Supabase Storage        Invoice images, PDFs
                                                  and generated filing
                                                  artifacts

  GST integration         Authorized GSP/ASP      GSTN data retrieval,
                          partner APIs            return upload and
                                                  filing workflows

  Observability           Structured logs, error  Operational visibility
                          tracking and metrics    and incident diagnosis
                          (provider to be         
                          selected)               

  Delivery                EAS Build / EAS Submit; Mobile builds and safe
                          EAS Update where        application updates
                          compatible              
  -----------------------------------------------------------------------

The exact model names, provider pricing, API capabilities and GSP terms
must be confirmed at implementation time. Model names in this document
are capability choices, not a promise that a particular model version
will remain available.

------------------------------------------------------------------------

## 2. Front end

### React Native + TypeScript + Expo

**Use for:** The primary Android and iOS application.

**Why:** - One TypeScript codebase can serve both platforms for most
product features. - Expo provides development tooling, native module
access, builds and updates around React Native. - TypeScript improves
maintainability for workflows that carry sensitive financial and filing
state. - A voice-first interface, camera capture, document upload, chat,
dashboards and approval screens can share most code.

**Implementation notes:** - Use Expo Development Builds for
production-oriented development and native dependencies. Expo Go is
useful for quick experiments but is not the production runtime
constraint. - Use Expo Router for navigation. - Use `expo-camera` /
image picker and document picker capabilities for invoice capture and
PDF selection. - Keep platform-specific differences in `.ios.tsx` and
`.android.tsx` only when necessary. - If a native capability is not
available through Expo modules, isolate it behind a small adapter and
add native Kotlin/Swift only where unavoidable. - Use EAS Build for
signed Android/iOS builds. Use EAS Update only for compatible
JavaScript/assets changes; native changes require a new build.

### Front-end state and validation

-   **TanStack Query:** server state, request caching, invalidation and
    retry behavior.
-   **Zustand:** optional local state for UI/session workflows; do not
    duplicate server state in it.
-   **React Hook Form + Zod:** useful for structured forms and
    client-side input validation.
-   Client-side validation improves usability but is never authoritative
    for tax calculations, access control or filing eligibility.

### Main app areas

1.  Onboarding, identity and business profile.
2.  GSTIN linking and consent.
3.  Voice/chat assistant.
4.  Invoice camera, gallery and PDF upload.
5.  Sales and purchase records.
6.  Reconciliation and exception resolution.
7.  GSTR-1 / GSTR-3B preparation workspace.
8.  Filing summary and human approval.
9.  GST authentication hand-off (EVC/DSC or supported GSP flow).
10. Filing status, ARN, acknowledgements and history.
11. GST learning/help centre and notifications.
12. Support and escalation.

------------------------------------------------------------------------

## 3. Backend and data platform

### Supabase

Use Supabase as the initial managed backend platform:

-   **PostgreSQL:** primary relational database.
-   **Supabase Auth:** user authentication and session management.
-   **Storage:** private invoice/document buckets and generated
    artifacts.
-   **Edge Functions:** secure server-side use cases and external
    integrations.
-   **Realtime:** optional, for filing status or long-running task
    updates where useful.
-   **Cron:** scheduled jobs such as due-date reminders and source
    monitoring.
-   **pgvector:** embeddings and semantic retrieval for GST knowledge.

**Why:** It reduces infrastructure and API boilerplate for the prototype
while retaining PostgreSQL portability and TypeScript server-side code.

### Security baseline

-   Enable Row Level Security (RLS) on every tenant-owned table.
-   Model `businesses` and `business_members`; do not assume one user
    can own only one GSTIN/business.
-   Enforce business membership and role checks inside trusted
    server-side functions as well as through RLS.
-   Never ship the Supabase service-role key or GSP credentials in the
    mobile app.
-   Store uploaded documents in private buckets; use short-lived signed
    URLs where needed.
-   Keep OTPs, passwords, signing secrets and access tokens out of LLM
    prompts, analytics and ordinary logs.
-   Record sensitive actions in append-only or tamper-evident audit
    records.
-   Apply rate limits, request-size limits, idempotency keys and
    least-privilege secrets.

### Suggested initial data domains

-   `profiles`
-   `businesses`
-   `business_members`
-   `gst_registrations`
-   `customers`
-   `suppliers`
-   `documents`
-   `invoices`
-   `invoice_items`
-   `transactions`
-   `reconciliation_runs`
-   `gst_returns`
-   `gst_return_versions`
-   `filing_attempts`
-   `filing_authorizations`
-   `filing_status_events`
-   `gst_sources`
-   `gst_source_documents`
-   `gst_knowledge_chunks`
-   `gst_rule_versions`
-   `gst_rule_test_runs`
-   `notifications`
-   `audit_logs`
-   `integration_connections`

Use UUID identifiers, timestamps, business scoping, explicit statuses
and version fields. Apply retention and deletion rules appropriate to
tax records and applicable law.

------------------------------------------------------------------------

## 4. Edge Functions and a migration-friendly backend

### Recommended structure

Keep each Edge Function thin. It should authenticate the caller,
validate the request, invoke a domain use case, persist results and
return a stable response. Put reusable business logic in ordinary
TypeScript modules that do not import Supabase-specific APIs.

Illustrative repository layout:

``` text
apps/
  mobile/
    app/
    src/
      features/
      components/
      services/
packages/
  domain/
    gst/
      calculations/
      validations/
      return-models/
      filing-state-machine/
    businesses/
    invoices/
  application/
    use-cases/
      prepare-return/
      reconcile-purchases/
      approve-filing/
      submit-filing/
    ports/
      repositories.ts
      gst-provider.ts
      document-storage.ts
      ai-provider.ts
      clock.ts
  adapters/
    supabase/
      repositories/
      storage/
      auth/
    gst/
      gsp-provider-a/
    ai/
      openai-provider/
    speech/
      transcription-provider/
  contracts/
    api/
    events/
supabase/
  functions/
    prepare-return/
    reconcile-purchases/
    validate-return/
    request-filing-approval/
    submit-return/
    get-filing-status/
    process-document/
    gst-source-sync/
    publish-gst-knowledge/
  migrations/
  tests/
```

This is a logical organization; it can start in a simpler monorepo and
be split only when scale requires it.

### Ports-and-adapters rule

The domain and application layers must not import: - `supabase-js` -
Supabase Edge Runtime APIs - a specific GSP SDK - OpenAI SDK types - a
specific storage vendor's types

Instead, define interfaces (ports), for example: -
`BusinessRepository` - `InvoiceRepository` - `ReturnRepository` -
`DocumentStorage` - `GSTProvider` - `AIProvider` -
`SpeechToTextProvider` - `TextToSpeechProvider` - `Clock` -
`AuditLogger`

Supabase, the GSP and AI vendors are adapters implementing those
interfaces.

### Why this makes migration easier

If the platform later moves from Supabase to a dedicated Node.js/NestJS
service, another cloud, or a separate worker: 1. Keep the GST domain and
use-case packages. 2. Replace the Supabase repository, auth, storage and
runtime adapters. 3. Re-host the same use cases in the new application
runtime. 4. Preserve API contracts, database migrations and audit
semantics. 5. Run the same domain and integration test suites against
the new adapters.

The migration will not be literally zero-effort: database policies,
auth, storage, scheduled jobs, secrets and deployment need replacement.
The goal is to avoid rewriting tax logic and business workflows.

### Edge Function design rules

-   One function should represent one clear use case or bounded
    workflow.
-   Keep execution short; do not run large OCR batches or long
    regulatory crawls in a single request.
-   Use a durable job record and worker/queue for long-running tasks.
-   Make write operations idempotent.
-   Validate all inputs with runtime schemas.
-   Derive user and business identity from verified auth context, not
    caller-supplied IDs alone.
-   Return stable, versioned response contracts.
-   Use explicit timeouts, bounded retries and exponential backoff for
    transient provider failures.
-   Distinguish retryable failures from permanent business-rule
    failures.
-   Store provider request IDs and safe diagnostic metadata, not secrets
    or full sensitive payloads.
-   Use database transactions for related state changes.
-   Never let an LLM call a filing endpoint directly. It may request a
    preparation or approval workflow; deterministic application code
    enforces permissions and state transitions.

------------------------------------------------------------------------

## 5. LLMs and AI models: what, why and boundaries

Use a model adapter so the application can switch model/provider without
changing domain logic. Select the smallest model that meets measured
quality, latency and cost requirements for each task.

  -------------------------------------------------------------------------------------
  Capability        Model type / candidate          Used for          Why
  ----------------- ------------------------------- ----------------- -----------------
  GST               Current general-purpose GPT     Understand        Strong language
  conversational    model                           questions,        understanding and
  assistant                                         explain           multilingual
                                                    workflows, ask    conversation
                                                    clarifying        
                                                    questions and     
                                                    summarize         

  Workflow          GPT model with tool calling /   Convert user      Helps coordinate
  orchestration     structured outputs              intent into a     workflows while
                                                    safe sequence of  the server
                                                    approved          retains control
                                                    application tools 

  Invoice           Vision-capable GPT model        Read invoice      Handles varied
  understanding                                     photos/PDF page   layouts and
                                                    images and        context beyond
                                                    extract fields    basic OCR
                                                    into a schema     

  Speech            Whisper or current              Convert voice     Enables
  transcription     speech-to-text model            commands to text  hands-free and
                                                                      low-literacy
                                                                      interaction

  Spoken responses  TTS model/provider              Read summaries    Makes the product
                                                    and guidance      more accessible
                                                    aloud             

  GST knowledge     Embedding model,                Embed approved    Enables semantic
  retrieval         e.g. `text-embedding-3-small`   GST documents and search over
                    or an evaluated alternative     user queries      curated knowledge

  GST answer        General-purpose GPT model with  Explain retrieved Combines language
  generation        RAG context                     GST provisions    quality with
                                                    and cite source   controlled source
                                                    documents         grounding

  Classification    LLM or smaller classifier       Suggest           Reduces manual
  suggestions                                       invoice/expense   categorization;
                                                    categories and    human/rule
                                                    flag uncertain    validation
                                                    entries           remains necessary

  Anomaly           Deterministic checks first;     Prioritize        Rules are
  assistance        optional ML later               unusual values    explainable; ML
                                                    and               can help rank
                                                    reconciliation    cases after
                                                    exceptions        enough data
                                                                      exists
  -------------------------------------------------------------------------------------

### Structured extraction contract

Invoice extraction should return schema-validated JSON, not free-form
prose. A typical result includes: - supplier and recipient GSTIN -
invoice number and date - place of supply - taxable value - line items,
HSN/SAC and quantities where present - CGST, SGST, IGST and cess
amounts - total invoice value - confidence per field - source page /
bounding box references where supported - unresolved fields and warnings

Persist the raw document, extracted candidate and user-corrected version
separately. Never silently overwrite source evidence.

### AI safety and correctness boundaries

AI may: - interpret a voice request; - extract candidate invoice data; -
suggest classifications; - explain a rule with source citations; -
summarize mismatches; - propose a draft workflow.

AI must not be the final authority for: - tax arithmetic; - tax rates
and effective dates; - ITC eligibility; - legal interpretation where
professional review is required; - user/business authorization; - GSTN
authentication; - final filing state.

Use deterministic, versioned rules and calculations for tax-critical
logic. Display uncertainty and source references. Escalate ambiguous or
high-impact cases to the user or a qualified GST professional.

------------------------------------------------------------------------

## 6. GST intelligence and retrieval

Use two separate products within the platform:

### GST Knowledge Base (for AI/RAG)

Contains official notifications, circulars, rules, forms, FAQs, portal
manuals and reviewed explanatory material. Each chunk should retain
source URL, document identifier, publication date, effective date if
applicable, jurisdiction, document type, version and review status.

### GST Rules Engine (for deterministic decisions)

Contains versioned executable rules for tax rates, HSN/SAC mappings,
return validations, due dates, interest/late fees and approved
eligibility checks. Each rule needs an effective-from/effective-to
period, source reference, tests, reviewer and release version.

**Important:** A GST Council recommendation is not automatically an
effective legal change. Confirm the applicable notification or legal
instrument and its effective date before publishing a production rule.

### Update lifecycle

`Detected → Archived → Parsed → AI-extracted → Verification pending → Approved → Tested → Scheduled/Published → Superseded`

LLM extraction is an analyst aid, not approval. Keep the original source
document and a human review record.

------------------------------------------------------------------------

## 7. GST provider integration

Integrate through an authorized GST Suvidha Provider (GSP) / suitable
ASP arrangement after commercial, technical and compliance due
diligence. Do not assume that direct GSTN API access is automatically
available to a new application.

Create a provider-neutral `GSTProvider` interface. The adapter should
map provider-specific API formats into internal types for: - GSTIN
verification/linking and consent; - supported return data retrieval; -
GSTR-2B and other supported data retrieval; - return upload/save/submit
operations; - authentication hand-off or supported EVC/DSC process; -
filing status and ARN retrieval.

Before selecting a provider, confirm sandbox availability, API coverage,
supported filing/authentication steps, per-GSTIN pricing, rate limits,
SLAs, data retention, security certifications and production onboarding.

The app's approval step is not a replacement for legally required GSTN
authentication. The taxpayer or authorized signatory must complete the
supported EVC/DSC or other required authentication.

------------------------------------------------------------------------

## 8. Delivery strategy

### Prototype / MVP

-   React Native + Expo mobile app.
-   Supabase Auth, PostgreSQL, Storage and RLS.
-   A small set of TypeScript Edge Functions.
-   One AI provider behind an adapter.
-   Invoice extraction with user correction.
-   Deterministic calculations and validations for the supported scope.
-   Assisted filing or a GSP sandbox until production integration is
    approved.
-   Audit trail and explicit approval workflow from the start.

### Production hardening

-   GSP production onboarding and certification requirements.
-   Queue/worker for long-running jobs.
-   Monitoring, alerting, backups and restore drills.
-   Security review, penetration testing and privacy/retention review.
-   Load tests, idempotency and provider outage drills.
-   GST professional review and regression tests for each rule release.

### Future scale

Introduce a dedicated Node.js/NestJS API, separate worker service, event
bus or independently deployed services only when justified by execution
limits, throughput, team ownership or operational needs. Keep
domain/application packages and contracts portable so the move is
incremental.

------------------------------------------------------------------------

## 9. Decision principles

1.  TypeScript across mobile, domain and server workflows where
    practical.
2.  PostgreSQL as the durable system of record.
3.  Supabase for speed, not as a permanent architectural dependency.
4.  AI for understanding and assistance; deterministic code for
    tax-critical outcomes.
5.  Human approval plus required legal authentication before filing.
6.  GSP adapter boundary to avoid provider lock-in.
7.  Versioned GST rules and immutable source evidence.
8.  Security, tenant isolation, auditability and idempotency from the
    first release.
