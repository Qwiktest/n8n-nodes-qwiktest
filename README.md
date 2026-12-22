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

Test → Create From Template needs the Qwiktest API release with test authoring (`POST /v1/tests`); the Test series
dropdown fills in once that release is live.

## Qwiktest Trigger

Starts a workflow on: Test Submitted (New Result), Results Released, New Enrolment, New Form Registration, Store Order
Paid, Test Started, Certificate Issued. Activating the workflow registers its webhook URL in Qwiktest for that one event
(`POST /v1/webhook-endpoints`); deactivating removes it. Each run gets the event as Qwiktest sends it:
`{ id, type, created, mode, livemode, data }`.

Before you activate:

- **Your n8n URL must be public and https** (not `localhost`), and its domain must be listed in Qwiktest →
  Developers → **Allowed domains** (tick *Include subdomains* for n8n cloud, e.g. `app.n8n.cloud`). Webhooks only go to
  allowed domains.
- **Webhook endpoints count against your plan:** each active trigger uses one (Pro 3 live, Business 10; sandbox keys 2).
  Delete unused ones on the Developers page or ask Qwiktest for a higher limit.
- The key needs `webhooks:manage`. **Options → Include names, emails and phones** also needs `students:contact`.

Every call is checked against the `Qwiktest-Signature` header (HMAC-SHA256 with the secret Qwiktest returned when the
trigger was registered, timestamps within 5 minutes); bad calls get 401. Delivery is at least once and in no particular
order: dedupe on `id` if a duplicate would hurt. Missed events stay listed for 90 days (`GET /v1/events`).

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
