# Project --- AI-Powered GST Compliance Platform

**Working product description:** A voice-first GST assistant that helps
Indian small-business owners organize invoices, understand compliance,
prepare GST returns and complete filing through an authorized GST
integration, with clear human review and required legal authentication.

**Primary users:** Small business owners in rural and semi-urban India.
The initial experience should be simple, multilingual and forgiving of
incomplete records. Accountant / GST practitioner access can be added
through business roles.

**Core promise:** "Tell the app what you need. It gathers and checks the
information, prepares a clear return summary, and asks you to approve
before any filing action."

------------------------------------------------------------------------

## 1. Product principles and non-negotiable safeguards

1.  **Voice-first, not voice-only.** Every important voice action has a
    visible text summary and accessible manual alternative.
2.  **Explain before acting.** The app shows the filing period, return
    type, figures, exceptions and consequences before approval.
3.  **No silent filing.** A voice command starts preparation; it never
    authorizes a legal filing.
4.  **Two distinct gates:** (a) in-app approval of the exact return
    version and (b) required GSTN/GSP authentication, such as EVC/DSC,
    completed by the authorized taxpayer/signatory.
5.  **Rules calculate; AI assists.** Tax arithmetic, rates, eligibility
    checks and final validations come from tested, versioned
    deterministic logic, not free-form LLM reasoning.
6.  **Evidence is retained.** Keep source documents, extracted
    candidates, user corrections, rule versions and filing
    acknowledgements.
7.  **Never infer success.** Mark a return filed only after checking the
    provider/GSTN filing status and recording the ARN/acknowledgement.
8.  **Secure by default.** Tenant isolation, consent, least privilege,
    audit logs and secret handling are foundational.
9.  **Provider-neutral boundaries.** Supabase, AI vendors and GSPs are
    replaceable adapters around stable domain workflows.
10. **Graceful recovery.** Network, model, document and GST-provider
    failures must leave the user with a clear status and safe next step.

------------------------------------------------------------------------

## 2. End-to-end customer journey

### Stage 1 --- Welcome and onboarding

**User experience** 1. User installs the Android/iOS app and chooses a
preferred language. 2. App explains what it can do and what still
requires taxpayer authorization. 3. User signs up and verifies their
contact method. 4. User creates a business profile: legal name, business
type, state, contact details and other required fields. 5. User links or
enters a GSTIN through the supported verification/consent flow. 6. App
explains what data will be accessed through the GSP and obtains explicit
consent.

**System implementation** - Supabase Auth creates the identity. -
`create-business` use case creates the business and owner membership in
a transaction. - GSTIN linking is performed through the configured
provider adapter, not by asking for a GST portal password. - Store
provider connection metadata and consent evidence securely. - Enforce
that the user can access only businesses for which they have a valid
membership.

**Completion state:** Business profile active; GSTIN connection status
visible as pending, verified, failed or action required.

### Stage 2 --- Home screen and readiness

The home screen should answer three questions without requiring GST
knowledge: - What needs attention? - What has already been completed? -
What can I ask the assistant to do?

Show the active business/GSTIN, current filing period, return status,
upcoming due dates, missing records, recent uploads and a prominent
voice/chat action.

A readiness indicator must explain its calculation; it must not imply
that a return is legally correct merely because the indicator is green.

### Stage 3 --- Voice request

Example: "Prepare my October GST returns."

**Flow** 1. User taps the microphone and speaks. 2. Speech-to-text
transcribes the request. 3. Assistant confirms the interpreted business,
period and return type. 4. If any essential detail is ambiguous, it asks
one focused question. 5. The orchestrator creates a preparation job and
calls only allowlisted tools.

**System implementation** - `transcribe-audio` calls the speech provider
through `SpeechToTextProvider`. - `interpret-gst-request` returns a
structured intent, for example: - action: `prepare_return` -
business_id: resolved from authenticated context - period: `YYYY-MM` -
return_types: approved supported types - confidence and missing fields -
Validate the intent against the user's business membership and product
capabilities. - The LLM does not receive GSP credentials or signing
secrets.

### Stage 4 --- Gather records and documents

The app gathers data from permitted sources: - GST data available
through the GSP, such as supported GSTR-2B data; - sales and purchase
invoices already stored in the app; - uploaded invoice photos and
PDFs; - user-entered transactions; - connected accounting software in a
later phase.

**Document intake** 1. User captures an invoice or uploads a PDF/image.
2. File is uploaded to a private Storage bucket. 3. A
`document-processing` job is created. 4. Image/PDF preprocessing and
OCR/vision extraction produce a structured candidate. 5. Schema
validation checks required fields and data types. 6. Deterministic
checks identify arithmetic inconsistencies and missing values. 7. User
sees the extracted fields and corrects uncertain information. 8.
Accepted values become normalized invoice records linked to the original
document.

**Important:** Never discard the original document. Track extraction
model/version, confidence, corrections and processing status.

### Stage 5 --- Reconcile and identify exceptions

The platform compares available sales/purchase records with supported
GST data and identifies: - invoices missing from one side; - duplicate
invoice numbers; - GSTIN or supplier mismatches; - taxable-value or
tax-component mismatches; - date/period inconsistencies; - credit/debit
note differences; - possible missing or incomplete documents; -
uncertain HSN/SAC or tax treatment; - records that need professional
review.

Each exception must include: - what differs; - source records used; -
why it matters; - suggested next action; - whether the user can resolve
it or needs a GST professional.

AI may summarize and prioritize exceptions. Deterministic matching and
calculation code must produce the underlying figures.

### Stage 6 --- Calculate and prepare returns

1.  The application selects the relevant approved rule version for the
    filing period and transaction date.
2.  The GST calculation module computes taxable values and tax
    components.
3.  Return mapping transforms normalized records into the internal
    GSTR-1 / GSTR-3B preparation model.
4.  Validation runs required-field, arithmetic, period, duplicate and
    cross-section checks.
5.  Unresolved issues are surfaced before the return can progress.
6.  The system creates a versioned draft return and stores the source
    record references and rule version used.

The app must clearly distinguish: - prepared estimate/draft; - validated
draft; - submitted/uploaded draft; - filed return confirmed by
provider/GSTN.

Never describe a draft as filed.

### Stage 7 --- Plain-language filing summary

Show a readable summary, not only tax tables: - business/GSTIN and
filing period; - return type; - outward supplies and relevant totals; -
eligible/ineligible or unresolved input-credit items where applicable; -
tax payable and available set-off as calculated by approved rules; -
late fee/interest estimate where supported; - missing documents and
unresolved exceptions; - warnings and assumptions; - exact return
version and timestamp.

Provide "Why is this amount shown?" explanations with links to the
source transaction and applicable rule/source. If the app cannot
establish a reliable answer, say so and request review.

### Stage 8 --- Human approval

1.  User reviews the summary.
2.  User can open supporting invoices and exception details.
3.  User explicitly approves the exact return version, period and return
    type.
4.  App records who approved, when, what version, what summary/hash was
    approved and the consent context.
5.  If the return changes after approval, invalidate that approval and
    require a fresh review.

**Approval is not EVC/DSC.** It is an application-level confirmation
only.

### Stage 9 --- GST authentication and submission

1.  Check the GSP connection and provider health.
2.  Check that the approved return version is still the current version.
3.  Prepare the provider-specific payload using the GSP adapter.
4.  Upload/save the return if supported by the provider.
5.  Hand off to the supported EVC/DSC or other required GSTN
    authentication process.
6.  Submit only after all required gates have succeeded.
7.  Store provider request/correlation identifiers and safe response
    metadata.
8.  Poll or receive status updates until final status is known.

The exact sequence depends on the chosen authorized GSP and current GSTN
integration requirements. Do not assume all providers expose identical
endpoints or that the app can complete every authentication step inside
its own UI.

### Stage 10 --- Confirmation and history

The app retrieves and verifies the final filing status. When
confirmed: - store ARN and acknowledgement details; - store filing
timestamp and return period; - preserve the submitted return snapshot
and its version; - show a clear success state and downloadable
acknowledgement where supported; - add the filing to business history; -
notify the user.

If the provider reports success but ARN/status cannot be verified, show
"verification pending" or "needs attention," not "filed."

------------------------------------------------------------------------

## 3. Functional modules

### A. Identity, business and permissions

-   User registration and authentication.
-   Business profile and multiple GSTIN/business support.
-   Business membership and roles: owner, staff, accountant, reviewer.
-   Consent records and connection lifecycle.
-   Server-enforced permissions and RLS.

### B. Voice and conversational assistant

-   Speech-to-text and text-to-speech.
-   Language selection and localized prompts.
-   Intent extraction into a typed schema.
-   Clarification questions.
-   Tool calling restricted to allowlisted use cases.
-   Conversation summaries that avoid retaining unnecessary sensitive
    data.

### C. Document intelligence

-   Image/PDF intake and storage.
-   OCR/vision extraction into a strict schema.
-   Confidence scoring and field-level correction.
-   Duplicate detection and invoice normalization.
-   Evidence linkage from return figures to source documents.

### D. Transaction and invoice management

-   Sales/purchase invoices and line items.
-   Credit/debit notes and adjustments where supported.
-   Customer/supplier master data.
-   Period and tax-component tracking.
-   Import/export and later accounting integrations.

### E. Reconciliation

-   Matching across app records and provider-returned data.
-   Duplicate, missing and mismatched record detection.
-   Exception queue and resolution workflow.
-   Reconciliation snapshots to make calculations reproducible.

### F. GST preparation and rules

-   Period selection and return draft generation.
-   Versioned calculation library.
-   Return mapping and schema validation.
-   Warnings, blocking errors and professional-review flags.
-   Reproducible calculation trace.

### G. Human approval and filing

-   Approval screen and immutable approval event.
-   Authentication hand-off.
-   Provider submission and status tracking.
-   ARN/acknowledgement capture.
-   Retry and reconciliation of uncertain submissions.

### H. GST Intelligence Engine

Detailed in Section 4.

### I. Notifications and compliance calendar

-   Filing due-date reminders based on approved, current data.
-   Missing-data reminders.
-   Filing status changes.
-   Regulatory update alerts relevant to a business.
-   User-controlled notification preferences.

### J. Admin and GST professional workspace

-   Review uncertain extractions and exceptions.
-   Review proposed regulatory changes.
-   Approve rule releases.
-   Support business access with explicit authorization.
-   Audit sensitive actions.

------------------------------------------------------------------------

## 4. GST Intelligence Engine

The GST Intelligence Engine keeps the platform's GST knowledge and
deterministic rules current. It is not one LLM prompt and it must not
silently rewrite production tax logic.

### 4.1 Two separate outputs

**GST Knowledge Base (RAG):** Human-readable source material used to
answer questions and explain compliance.

Examples: - Acts, rules and amendments; - CBIC notifications and
circulars; - GST Council material; - GST portal advisories, FAQs and
manuals; - official forms and filing instructions; - reviewed
professional explanations.

**GST Rules Engine:** Executable, versioned rules used by calculations
and validations.

Examples: - tax rates and effective dates; - HSN/SAC mappings where
licensed/authoritative data is available; - return schema and validation
rules; - due dates and extensions; - interest/late-fee calculations; -
approved eligibility and place-of-supply checks.

A document may be indexed in the knowledge base before a related
executable rule is approved. These publication paths must remain
separate.

### 4.2 Official source monitoring

Prioritize official sources and preserve source provenance: - GST
Portal: https://www.gst.gov.in/ - CBIC: https://cbic.gov.in/ - GST
Council: https://gstcouncil.gov.in/ - e-Gazette:
https://egazette.gov.in/

Use official feeds/APIs where available. If a source has no stable feed,
use controlled polling and robust change detection; avoid brittle
scraping where possible. Respect website terms and rate limits.

### 4.3 Daily/urgent update pipeline

1.  **Schedule:** Supabase Cron triggers a lightweight source-sync
    function on a defined cadence; urgent sources can have more frequent
    checks.
2.  **Discover:** Fetch source indexes, feeds or approved pages.
3.  **Archive:** Store original files and metadata in private object
    storage.
4.  **Fingerprint:** Hash content and compare metadata to detect
    new/changed documents.
5.  **Parse:** Extract text from HTML/PDF; use OCR only when necessary.
6.  **Classify:** Identify document type, jurisdiction, topic,
    publication date and likely effective date.
7.  **AI extraction:** Ask an LLM to produce candidate structured
    changes with exact source passages and uncertainty markers.
8.  **Cross-check:** Verify the original notification/instrument and
    effective date. A GST Council recommendation alone is not proof that
    a legal change is in force.
9.  **Human review:** Qualified GST reviewer approves legal meaning and
    impact.
10. **Test:** Add/update deterministic rules and run unit, regression
    and boundary-date tests.
11. **Publish:** Publish approved knowledge chunks to pgvector and
    approved rules as a new immutable rule release.
12. **Notify:** Identify affected users/periods and send relevant
    explanations.
13. **Monitor:** Record failures, stale sources and review backlog.

### 4.4 Change status lifecycle

`DETECTED → ARCHIVED → PARSED → AI_ANALYZED → REVIEW_PENDING → APPROVED → TESTED → SCHEDULED → PUBLISHED → SUPERSEDED`

Rejected or withdrawn candidates should remain in the audit history with
reasons.

### 4.5 Rule versioning and effective dates

Every rule release should include: - unique rule ID and version; -
source instrument and URL/document reference; - publication date; -
effective-from and effective-to dates; - affected transaction/filing
periods; - jurisdiction and applicability conditions; - reviewer and
approval timestamp; - test suite version and results; - release status.

Do not overwrite old rules. Historical returns must be reproducible
using the rule version that applied to their relevant dates. Support
boundary tests immediately before, on and after an effective date.

### 4.6 RAG retrieval flow

1.  User asks a GST question.
2.  Detect language and classify the topic.
3.  Retrieve relevant approved chunks from pgvector, filtered by
    document status, jurisdiction, date and applicability.
4.  Rerank/select source passages.
5.  Generate a plain-language explanation using only the retrieved
    evidence.
6.  Show source title, document number, date and link where available.
7.  If sources conflict, are outdated or do not answer the question, say
    so and escalate rather than inventing a definitive answer.

RAG answers are informational and should not be presented as a formal
tax opinion.

### 4.7 GST Intelligence data model

Suggested tables: - `gst_sources` - `gst_source_checks` -
`gst_source_documents` - `gst_document_versions` -
`gst_document_extractions` - `gst_knowledge_chunks` -
`gst_rule_candidates` - `gst_rule_versions` - `gst_rule_approvals` -
`gst_rule_test_runs` - `gst_rule_releases` - `gst_update_impacts` -
`gst_update_notifications`

------------------------------------------------------------------------

## 5. GST API / GSP integration design

### 5.1 Integration strategy

For an early product, evaluate partnering with an existing authorized
GSP rather than assuming direct GSTN production access. A provider may
expose different capabilities for data retrieval, return
preparation/upload, authentication and filing. Validate the actual
contract and sandbox before designing the final workflow.

### 5.2 Provider adapter

Define an internal interface such as:

``` ts
interface GSTProvider {
  verifyGSTIN(input: VerifyGSTINInput): Promise<GSTINVerification>;
  fetchReturnData(input: FetchReturnDataInput): Promise<ReturnSourceData>;
  fetchGSTR2B(input: FetchGSTR2BInput): Promise<GSTR2BData>;
  saveReturnDraft(input: SaveReturnDraftInput): Promise<ProviderDraftResult>;
  submitReturn(input: SubmitReturnInput): Promise<ProviderSubmissionResult>;
  getFilingStatus(input: FilingStatusInput): Promise<ProviderFilingStatus>;
  getAcknowledgement(input: AcknowledgementInput): Promise<FilingAcknowledgement>;
}
```

This is an illustrative internal contract. Implement only operations
supported by the selected provider. Authentication may require a
separate redirect, OTP/EVC/DSC hand-off or provider-specific flow; model
it explicitly rather than assuming the methods above are universal.

### 5.3 Connection and credential security

-   Use provider-approved GSTIN linking and consent.
-   Store credentials/tokens only in server-side secret storage or
    encrypted connection storage appropriate to the provider contract.
-   Never collect or log GST portal passwords or OTPs unless a
    provider's documented flow explicitly requires a secure, approved
    hand-off; prefer not to handle them.
-   Rotate secrets and support revocation/disconnection.
-   Scope each provider connection to the correct business/GSTIN.
-   Keep a full audit trail of consent, token refresh, access and
    disconnection.

### 5.4 Filing state machine

Recommended internal states:

``` text
DRAFT
  → VALIDATING
  → VALIDATED
  → APPROVAL_PENDING
  → APPROVED
  → AUTHENTICATION_PENDING
  → READY_TO_SUBMIT
  → SUBMISSION_PENDING
  → PROVIDER_ACCEPTED
  → FILING_VERIFICATION_PENDING
  → FILED

Terminal / exception states:
VALIDATION_FAILED
APPROVAL_REJECTED
AUTHENTICATION_FAILED
SUBMISSION_FAILED
PROVIDER_REJECTED
STATUS_UNKNOWN
RECONCILIATION_REQUIRED
CANCELLED
```

`PROVIDER_ACCEPTED` is not the same as `FILED`. Only transition to
`FILED` after the provider/GSTN status and ARN/acknowledgement have been
verified according to the integration contract.

### 5.5 Idempotency and uncertain outcomes

Before any submission: - create a unique internal filing attempt ID; -
persist the exact approved return version and payload hash; - send an
idempotency key if the provider supports it; - store provider
correlation/request IDs.

If the request times out after submission: 1. Do not blindly submit
again. 2. Mark `STATUS_UNKNOWN`. 3. Query provider status using the
correlation ID or supported lookup key. 4. Reconcile provider state with
the internal attempt. 5. Retry only when the provider confirms that no
submission occurred or its documented idempotency mechanism makes retry
safe.

------------------------------------------------------------------------

## 6. Edge cases and recovery harness

Design edge cases as explicit states, not ad-hoc alerts.

  -----------------------------------------------------------------------
  Scenario                            Expected handling
  ----------------------------------- -----------------------------------
  Voice command unclear               Ask a short clarification; do not
                                      create a filing action from a guess

  Wrong business/GSTIN selected       Confirm business context before
                                      data access or preparation

  User lacks business permission      Deny server-side; log a security
                                      event

  GSTIN verification unavailable      Keep connection pending; offer
                                      retry or support

  Invoice image blurry/cropped        Request recapture; preserve
                                      original upload

  Unsupported/corrupt PDF             Show clear error and accepted
                                      formats; do not lose file

  OCR/LLM low confidence              Mark fields for manual review; do
                                      not silently accept

  Duplicate invoice                   Flag possible duplicate and require
                                      resolution

  Missing supplier/customer GSTIN     Apply scope-specific validation;
                                      request missing data or
                                      professional review

  Conflicting invoice values          Show source values and require
                                      correction

  GST source data unavailable         Mark data retrieval incomplete;
                                      never imply reconciliation is
                                      complete

  GSTR-2B or provider data delayed    Show last successful sync time and
                                      allow safe retry

  Regulatory source changed during    Pin the draft to its rule version;
  preparation                         check whether a newer effective
                                      rule requires recalculation before
                                      approval

  Rule effective date boundary        Select rules by applicable date and
                                      test before/on/after boundary

  Tax calculation mismatch            Block filing and expose calculation
                                      trace for review

  Return has blocking errors          Prevent approval/submission until
                                      resolved

  User edits after approval           Invalidate approval; create a new
                                      return version and require
                                      re-approval

  User cancels before submission      Cancel safely and retain audit
                                      history

  EVC/DSC expires or fails            Return to authentication
                                      pending/failed; do not mark filed

  GSP rate limit / outage             Backoff and retry only safe
                                      operations; show provider issue

  Submission times out                Set `STATUS_UNKNOWN`; query
                                      provider before retry

  Duplicate submission risk           Use idempotency and filing-attempt
                                      reconciliation

  Provider accepted but ARN missing   Keep verification pending; do not
                                      show filed

  ARN/status disagreement             `RECONCILIATION_REQUIRED`; escalate
                                      and preserve evidence

  Edge Function timeout               Persist job state; resume through
                                      worker rather than restarting
                                      blindly

  Database transaction fails          Roll back related state changes;
                                      return retryable error where
                                      appropriate

  User loses network                  Preserve local draft inputs safely;
                                      resume from server-confirmed state

  AI provider unavailable             Allow manual invoice entry/review;
                                      queue noncritical AI work

  AI returns malformed JSON           Reject schema; retry within limits
                                      or request manual review

  Cross-tenant ID tampering           RLS and server authorization deny
                                      access; add security telemetry

  Notification delivery fails         Keep notification event durable and
                                      retry independently

  GST professional review required    Route to authorized reviewer; do
                                      not let the LLM waive the
                                      requirement
  -----------------------------------------------------------------------

### Reliability patterns

-   **Idempotency:** for create, process, approve and submit operations.
-   **Outbox/event pattern:** commit business state and an event record
    together; dispatch asynchronously.
-   **Retry policy:** exponential backoff with jitter for transient
    errors; no retries for permanent validation failures.
-   **Circuit breaker:** pause calls to a failing provider and
    communicate degraded status.
-   **Dead-letter handling:** retain jobs that exceed retry limits for
    investigation.
-   **Correlation IDs:** connect app request, Edge Function, provider
    call and filing attempt.
-   **Reconciliation jobs:** periodically compare internal filing state
    with provider status.
-   **Audit trail:** record actor, business, action, object/version,
    timestamp and safe metadata.

------------------------------------------------------------------------

## 7. Supabase Edge Functions: implementation map

Each function is an adapter entry point to an application use case. Keep
tax rules and business logic in portable TypeScript packages.

  -----------------------------------------------------------------------------
  Edge Function                Responsibility           Important controls
  ---------------------------- ------------------------ -----------------------
  `create-business`            Create business and      Auth required;
                               owner membership         transaction; duplicate
                                                        checks

  `link-gstin`                 Start provider           Membership check;
                               verification/consent     provider adapter;
                               flow                     consent audit

  `process-document`           Register upload and      Private storage;
                               enqueue extraction       size/type validation;
                                                        idempotency

  `extract-invoice`            Run OCR/vision and       Provider adapter;
                               validate candidate       schema validation;
                                                        confidence thresholds

  `confirm-invoice`            Save user-corrected      Permission check;
                               invoice data             source evidence; audit

  `sync-gst-data`              Fetch supported GST data Rate limits; provider
                               from GSP                 adapter; sync cursor

  `reconcile-purchases`        Match records and create Deterministic matching;
                               exceptions               repeatable run ID

  `prepare-return`             Build versioned return   Business scope; period
                               draft                    validation; rule
                                                        version pinned

  `validate-return`            Run deterministic return Rule package;
                               checks                   blocking/warning
                                                        distinction

  `get-filing-summary`         Produce human-readable   Read authorization;
                               summary data             exact return version

  `request-filing-approval`    Record explicit user     Re-auth/confirmation as
                               approval                 appropriate;
                                                        hash/version binding

  `start-gst-authentication`   Begin supported EVC/DSC  Provider-specific;
                               hand-off                 never expose secrets

  `submit-return`              Submit approved payload  Approval check; auth
                                                        state; idempotency;
                                                        audit

  `get-filing-status`          Query provider/GSTN      Correlation ID; safe
                               status                   polling

  `verify-filing`              Verify filed state and   Evidence required
                               ARN                      before `FILED`

  `gst-source-sync`            Discover and archive     Scheduled;
                               official source updates  rate-limited; source
                                                        provenance

  `analyze-gst-update`         Extract candidate        LLM output is untrusted
                               regulatory changes       candidate data

  `approve-gst-update`         Record professional      Authorized reviewer;
                               approval                 immutable approval

  `publish-gst-knowledge`      Chunk/embed approved     Approved-only indexing;
                               documents                version metadata

  `publish-gst-rules`          Release tested           Approval + passing
                               deterministic rules      tests; immutable
                                                        release

  `send-notifications`         Deliver                  Preferences;
                               due-date/status/update   deduplication;
                               alerts                   independent retries
  -----------------------------------------------------------------------------

### Example function execution pattern

1.  Receive request and validate request schema.
2.  Verify Supabase JWT and derive authenticated user.
3.  Resolve business membership and role.
4.  Load current domain state.
5.  Call a use case from `packages/application`.
6.  Use repository/provider ports implemented by adapters.
7.  Commit domain changes and audit/outbox events transactionally where
    possible.
8.  Return a versioned response DTO.
9.  Emit safe logs with correlation ID.

Keep Edge Function handlers thin. Do not duplicate calculations across
functions.

### Long-running jobs

Document processing, large syncs and regulatory crawling may exceed
request/runtime limits. For those: - create a durable job record; -
return a job ID promptly; - process in bounded chunks using a
worker/queue; - persist checkpoints and retry counts; - expose progress
through polling or Realtime; - make every chunk idempotent.

Start with Supabase Cron and bounded Edge Functions. Add a dedicated
worker when workload, execution limits or throughput justify it.

------------------------------------------------------------------------

## 8. Database and tenancy model

### Core entities

``` text
profiles
  └── business_members ── businesses ── gst_registrations
                                      ├── customers
                                      ├── suppliers
                                      ├── documents
                                      ├── invoices ── invoice_items
                                      ├── transactions
                                      ├── reconciliation_runs ── reconciliation_exceptions
                                      ├── gst_returns ── gst_return_versions
                                      │                   ├── filing_authorizations
                                      │                   ├── filing_attempts
                                      │                   └── filing_status_events
                                      └── audit_logs

GST intelligence:
gst_sources → gst_source_documents → gst_document_versions
                                      └── gst_knowledge_chunks
gst_rule_candidates → gst_rule_versions → gst_rule_test_runs → gst_rule_releases
```

This is a conceptual model; refine constraints and normalization during
schema design.

### Multi-tenant rules

-   A user may belong to multiple businesses.
-   A business may have multiple authorized users with different roles.
-   Every business-owned row carries `business_id`.
-   RLS checks membership and role for every operation.
-   Edge Functions independently enforce authorization for sensitive
    actions.
-   Never trust a `business_id` from the client without checking
    membership.
-   Use database transactions for return versioning, approvals and
    filing state changes.

------------------------------------------------------------------------

## 9. Migration and loose coupling strategy

The product starts on Supabase for speed, but its domain must not depend
on Supabase.

### Separation of concerns

**Domain layer** - GST entities and value objects. - Calculations,
validation rules and filing state machine. - No database SDK, HTTP
framework or vendor imports.

**Application layer** - Use cases such as `PrepareReturn`,
`ReconcilePurchases`, `ApproveFiling`, `SubmitReturn`. - Defines
repository and provider interfaces (ports). - Coordinates domain
behavior and transactions.

**Adapter layer** - Supabase repositories, Auth, Storage and Edge
Function handlers. - GSP-specific API client. - OpenAI/model adapter,
transcription and TTS adapters. - Logging, queue and notification
adapters.

**Delivery layer** - React Native mobile app. - Supabase Edge Functions
initially. - Admin/reviewer web app when needed.

### If moving off Supabase later

1.  Keep `packages/domain`, `packages/application` and shared contracts.
2.  Implement new PostgreSQL repositories or another persistence
    adapter.
3.  Replace Supabase Auth with the chosen identity provider and map
    user/business identities.
4.  Migrate Storage objects and update signed URL/download adapters.
5.  Move scheduled jobs and long-running work to a queue/worker
    platform.
6.  Host application use cases behind a Node.js/NestJS API or another
    runtime.
7.  Run dual-read or controlled migration tests, then cut over.
8.  Preserve audit history, filing attempts, rule versions and source
    documents.

Avoid Supabase-specific types leaking into domain contracts. Keep SQL
migrations portable where practical, while accepting that RLS policies
and some Postgres features need deliberate migration.

### When to add a separate backend or worker

Do not add NestJS just for architectural fashion. Introduce it when one
or more real constraints appear: - Edge Function execution limits are
repeatedly reached; - long-running jobs need durable worker
orchestration; - complex integrations need persistent connections or
specialized runtimes; - throughput or latency requires independent
scaling; - multiple teams need separately deployed services; -
operational controls require a dedicated API/worker tier.

------------------------------------------------------------------------

## 10. API contracts and internal events

Use stable, versioned DTOs between the mobile app and backend. Do not
expose database rows directly as the public API contract.

Example internal events: - `BusinessCreated` - `GSTINLinkRequested` -
`GSTINVerified` - `DocumentUploaded` - `InvoiceExtractionCompleted` -
`InvoiceConfirmed` - `GSTDataSyncCompleted` -
`ReconciliationCompleted` - `ReturnDraftCreated` - `ReturnValidated` -
`FilingApprovalGranted` - `AuthenticationCompleted` -
`FilingSubmissionStarted` - `FilingStatusChanged` - `FilingVerified` -
`GSTSourceDocumentDetected` - `GSTRuleReleasePublished`

Include event ID, schema version, business ID, aggregate ID, timestamp
and correlation ID. Avoid embedding unnecessary personal or
tax-sensitive payloads in events.

------------------------------------------------------------------------

## 11. Testing and quality strategy

### Unit tests

-   GST calculations and rounding.
-   Rule effective-date boundaries.
-   Return mapping and validations.
-   Filing state transitions.
-   Permission and approval conditions.

### Integration tests

-   Supabase repositories and RLS.
-   Storage upload/download permissions.
-   Edge Function auth and business scoping.
-   GSP sandbox adapter.
-   AI schema and provider adapters.

### End-to-end tests

-   Onboard and link GSTIN.
-   Upload and correct an invoice.
-   Reconcile records.
-   Prepare and validate a return.
-   Approve a specific return version.
-   Complete sandbox authentication/submission.
-   Verify status and ARN handling.

### Regression and safety tests

-   Golden invoice extraction set across languages/layouts.
-   Golden GST calculation cases reviewed by a GST professional.
-   Cross-tenant access attempts.
-   Duplicate requests and retry storms.
-   Provider timeout after successful remote submission.
-   AI prompt injection in uploaded documents and retrieved web content.
-   Malformed model output and unavailable model provider.
-   Historical return reproducibility after a rule release.

No production filing release should rely only on happy-path UI tests.

------------------------------------------------------------------------

## 12. Phased implementation roadmap

### Phase 0 --- Foundation

-   Confirm initial supported taxpayer segments and return types.
-   Confirm GSP partner path and legal/compliance requirements.
-   Define threat model, data retention and consent.
-   Create monorepo, TypeScript contracts and domain/application
    boundaries.
-   Create Supabase schema, RLS and audit model.

### Phase 1 --- Usable GST organizer

-   Authentication, business profile and GSTIN linking path.
-   Invoice upload and manual correction.
-   Invoice/customer/supplier records.
-   Basic dashboard and filing calendar.
-   Initial GST help content.

### Phase 2 --- AI-assisted preparation

-   Voice transcription and intent confirmation.
-   Invoice vision extraction.
-   Reconciliation and exception workspace.
-   Deterministic calculation/rules package.
-   Draft GSTR-1 / GSTR-3B preparation for the explicitly supported
    scope.

### Phase 3 --- Review and assisted filing

-   Plain-language filing summary.
-   Version-bound human approval.
-   Filing state machine and audit trail.
-   GSP sandbox integration and authentication hand-off.
-   Status/ARN verification and recovery flows.

### Phase 4 --- Production filing

-   GSP production onboarding and security review.
-   Provider-specific EVC/DSC workflow.
-   Monitoring, alerts, reconciliation and support operations.
-   Controlled pilot with qualified GST review.

### Phase 5 --- GST Intelligence automation

-   Official source monitoring and archive.
-   AI extraction with reviewer approval.
-   RAG knowledge base with citations.
-   Versioned deterministic rule releases and regression tests.
-   Targeted regulatory update notifications.

### Phase 6 --- Scale and expansion

-   Dedicated workers/queue if required.
-   Accountant/reviewer workspace and delegated access.
-   Accounting/ERP integrations.
-   Additional languages and accessibility improvements.
-   Additional return types and taxpayer segments after validation.

------------------------------------------------------------------------

## 13. Open decisions to resolve before production

1.  Which taxpayer types and return types are in the first release?
2.  Is the first release owner-only, or does it include accountants/GST
    consultants?
3.  Which GSP partner will be used, and exactly which
    APIs/authentication flows does it support?
4.  Which languages are required at launch, and which speech providers
    perform well for those languages and accents?
5.  What is the approved source of each tax-rate, HSN/SAC, due-date and
    validation dataset?
6.  Which actions require GST professional review, and who is authorized
    to provide it?
7.  What are the retention, deletion, consent and support-access
    policies?
8.  What volume and processing-time targets will trigger a dedicated
    worker or separate backend?

------------------------------------------------------------------------

## 14. Definition of done for a filing workflow

A filing workflow is complete only when: - the correct business and
filing period are confirmed; - source data retrieval and reconciliation
status are visible; - calculations use an approved, versioned rule
set; - blocking validation issues are resolved; - the user has approved
the exact return version; - required GSTN/GSP authentication is
completed; - submission is safely tracked with idempotency/correlation
identifiers; - final filing status is verified; - ARN/acknowledgement is
stored and shown; - all critical actions have audit evidence; - failure
and uncertain-outcome paths have been tested.

**Product north star:** Make GST compliance understandable and
manageable for a small-business owner without hiding uncertainty,
removing taxpayer control or compromising filing correctness.
