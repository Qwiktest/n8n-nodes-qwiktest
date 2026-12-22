# n8n-nodes-qwiktest

[n8n](https://n8n.io) nodes for [Qwiktest](https://qwiktest.in): online tests and exams for institutes, coaching
centres and educators. Enrol students, send one-tap login links, copy tests from a template, and start workflows the
moment a student submits.

## Install

- **n8n (cloud or self-hosted, owner / admin):** Settings → Community nodes → Install → `n8n-nodes-qwiktest`.
- **Self-hosted with npm:** in your n8n folder (`~/.n8n/nodes`), run `npm install n8n-nodes-qwiktest`, then restart n8n.

## Credentials: Qwiktest API

1. In Qwiktest: Developers → API keys → **New key**. Tick the scopes your workflow needs (below). Copy the key (it is
   shown once).
2. In n8n: Credentials → New → **Qwiktest API** → paste the key. Leave **Base URL** as it is.
   The test calls `GET /v1/me`.

Live keys (`qt_live_…`) need the Pro plan or above (or a grant from Qwiktest). Sandbox keys (`qt_test_…`) work on every
plan and see only the sample tests: use one to build and test your workflow.

## Qwiktest node

| Resource → Operation | What it does | Key scope |
| --- | --- | --- |
| Enrolment → Create | Gives a student a place on a test or a private test series (creates the student if new) | `enrollments:write` |
| Login Link → Create | A single-use link that signs the student in and opens a test, a series or My tests (for WhatsApp / SMS / email) | `launch:write` |
| Test → Create From Template | Copies one of your tests with a new name and dates, and can publish it | `tests:write` |
| Batch → Add Student | Adds a student to a batch (Candidates → Groups) | `candidates:write` |
| Student → Find | By your own id or by email (email needs `students:contact`) | `candidates:read` |
| Result → Find Latest | A student's latest finished attempt, optionally on one test | `attempts:read` |

Required fields are at the top; everything else is under **Additional Fields**. Metadata fields take a JSON object
(`{"crm_id": "L-2231"}`) and come back in webhooks. A search that finds nothing returns no items. With **Continue On
Fail** a failed item returns `{ "error": "<Qwiktest's message>" }`.

Test → Create From Template copies a test you already made in Qwiktest (questions, sections, rules) and can publish the
copy straight away; the Test series dropdown lists your series.

## Qwiktest Trigger

Starts a workflow on: Test Submitted (New Result), Results Released, New Enrolment, New Form Registration, Store Order
Paid, Test Started, Certificate Issued. Activating the workflow registers its webhook URL in Qwiktest for that one event
(`POST /v1/webhook-endpoints`); deactivating removes it. Each run gets the event as Qwiktest sends it:
`{ id, type, created, mode, livemode, data }`.

Before you activate:

- **Your n8n URL must be public and https** (not `localhost`), and its domain must be listed in Qwiktest →
  Developers → **Allowed domains** (tick *Include subdomains* for n8n cloud, e.g. `app.n8n.cloud`). Webhooks only go to
  allowed domains.
- **Webhook endpoints count against your plan:** each active trigger uses one (Pro 10 live, Business 25; sandbox keys 2).
  Delete unused ones on the Developers page or ask Qwiktest for a higher limit.
- The key needs `webhooks:manage`. **Options → Include names, emails and phones** also needs `students:contact`.

Every call is checked against the `Qwiktest-Signature` header (HMAC-SHA256 with the secret Qwiktest returned when the
trigger was registered, timestamps within 5 minutes); bad calls get 401. Delivery is at least once and in no particular
order: dedupe on `id` if a duplicate would hurt. Missed events stay listed for 90 days (`GET /v1/events`).

## Example workflows

**Sell a test on your website** (Razorpay, Stripe, WooCommerce, Shopify… → Qwiktest)
1. Trigger: your payment app's "payment captured" / "order paid".
2. Qwiktest → Enrolment → Create: test or series, the buyer's name and email (phone optional), and your own user id.
3. Qwiktest → Login Link → Create for the same student and test.
4. Send the link by WhatsApp, SMS or email. One tap signs them in; no password.

**Results to a sheet and the parent's WhatsApp**
1. Qwiktest Trigger: Test Submitted (New Result), or Results Released if you hold results back.
2. Google Sheets → Append row: your user id, score, out of, rank, percentile (`data.external_user_id`, `data.score`,
   `data.max_score`, `data.rank`, `data.percentile`).
3. Your WhatsApp / SMS app: send the score to the number you keep in your CRM (matched by `data.external_user_id`).

**Lead form → test → follow-up**
1. Qwiktest Trigger: New Form Registration (or a form in another app).
2. Batch → Add Student, then Enrolment → Create for your scholarship or entrance test.
3. Wait for Qwiktest Trigger: Test Submitted, then IF score ≥ your cut-off → your CRM / counsellor's queue.

**Weekly test from a template**
1. Schedule Trigger: every Sunday 6 pm.
2. Test → Create From Template with this week's name and dates, Publish on.
3. Enrolment → Create for each student in your list, then send each a Login Link.

Full API reference, every event's fields and error codes: [qwiktest.in/developers](https://qwiktest.in/developers).

## Develop

```sh
npm install
npm test        # builds, then runs the tests against a local mock API (test/mock-api.cjs)
npm run lint    # n8n's community node rules
```

`nodes/shared/spec.ts` is generated from the Qwiktest no-code spec (the same one behind the Zapier, Make and Pabbly
apps, so fields and labels stay the same everywhere); please open an issue rather than editing it.

## Licence

MIT
