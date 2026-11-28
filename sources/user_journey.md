# User Journey --- Voice-First GST Compliance Assistant

## Experience principle

Design the product around a conversation-first, task-driven experience
rather than a traditional accounting dashboard. The user should feel
they are speaking with a helpful business assistant, not operating
complicated tax software.

The microphone and conversational interface are central. Simple visual
summaries support review and confirmation, while conventional controls
are available for tasks such as uploading invoices, browsing records,
and downloading reports.

## 1. First-time onboarding

1.  Welcome the user with a friendly voice.
2.  Ask them to choose their preferred language.
3.  Start a short conversation about their business:
    -   What kind of business do you run?
    -   Where is it located?
    -   What products or services do you sell?
    -   What is your approximate turnover?
    -   Are you already registered for GST?
4.  Ask only the questions needed for the current task. Do not overwhelm
    the user with a long questionnaire.
5.  Summarize the information collected in the user's language.
6.  Ask the user to confirm before saving the business profile.
7.  Explain what the assistant can help with next.

Build the business profile progressively as the user uses more services.

## 2. Home and everyday interaction

Keep the home screen simple, with one prominent microphone action and a
few useful suggestions, such as: - Check my GST status - Record today's
sales - Record a purchase - Ask a GST question - View upcoming deadlines

The user should be able to start speaking immediately without navigating
through multiple menus.

## 3. Record sales and purchases

Example user interaction:

> "Today I sold groceries worth ₹8,500 and purchased stock worth
> ₹4,000."

The assistant should: 1. Understand the transaction details. 2. Ask for
missing information only when it is necessary. 3. Separate sales from
purchases and identify relevant dates and amounts. 4. Read back a
concise summary. 5. Ask the user to confirm or correct it. 6. Save the
confirmed information and make it available for later review and return
preparation.

Allow users to correct a transaction naturally, for example: "The
purchase amount was actually ₹4,500."

## 4. Ask questions and get guidance

Users can ask questions in everyday language, such as: - Do I need GST
registration? - What is this GST notice asking me to do? - When is my
next return due? - What records should I maintain?

Respond in simple language and the user's preferred language. Ask
relevant follow-up questions when the answer depends on
business-specific facts. Clearly communicate uncertainty and distinguish
general guidance from verified, business-specific conclusions.

## 5. Compliance monitoring and reminders

The assistant keeps track of relevant tasks based on the user's
confirmed business profile and applicable GST status.

It can: - Explain upcoming obligations and deadlines. - Remind users
about relevant tasks. - Identify missing records that may be needed for
a return. - Explain what action is required and why. - Let users ask for
clarification by voice.

Avoid sending irrelevant reminders. Applicability should be checked
against the user's confirmed registration status and current rules.

## 6. Return preparation

When the user says, "Help me prepare this month's GST return":

1.  Identify the relevant return and period based on the user's
    confirmed profile.
2.  Gather available sales, purchase, and other required information.
3.  Identify missing, inconsistent, or unconfirmed details.
4.  Ask the user targeted questions to resolve gaps.
5.  Prepare the relevant filing information and calculations.
6.  Present a clear summary of the source records, assumptions, and
    calculated amounts.
7.  Ask the user to review and explicitly approve before any submission.
8.  If filing or payment is supported, clearly explain the action and
    obtain the required authorization before proceeding.
9.  Confirm the outcome and explain any remaining tasks.

Do not imply that a return has been filed or a payment completed unless
the relevant system confirms success.

## 7. After the task

After a task is completed, explain: - What was completed. - What remains
pending. - Any records the user should retain. - The next relevant
compliance activity or deadline.

The assistant should help the user understand the outcome, not just show
a success message.

## 8. Long-term relationship

As the user continues using the product, the assistant can use confirmed
business information and transaction history to make interactions more
contextual. It should remain transparent about what it remembers and
allow users to review and correct important information.

Over time, the same trusted assistant can expand beyond GST into broader
small-business support.

## UX design recommendations

### Voice-first, not voice-only

Voice is the primary input and response mode. Use visual summaries for
amounts, dates, tax calculations, and confirmations. Provide text or
touch alternatives when speech is inconvenient or unavailable.

### Progressive onboarding

Collect only the information needed for the user's current goal. Build
the profile over multiple interactions rather than presenting a lengthy
registration form.

### Explicit confirmation

Repeat important details before saving them or using them in
calculations. Require explicit approval for consequential actions.

### Plain language

Avoid unexplained tax terminology. When a technical term is necessary,
explain it in familiar words and in the user's chosen language.

### Contextual assistance

Offer suggestions based on the user's current stage: onboarding, record
keeping, return preparation, or pending compliance tasks.

### Trust and safety

Show the information used for calculations, flag missing or uncertain
inputs, protect financial data, and direct users to qualified
professionals or official sources when required.

## North-star experience

A small business owner should be able to manage routine GST-related
activities through a few natural conversations across the month, without
needing to learn how accounting software or complicated GST portals
work.
