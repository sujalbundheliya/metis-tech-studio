# HVAC inquiry follow-up demo

Status: implementation-ready draft, 1 December 2026. No live client integration or customer results claimed.

## Offer and audience

Help a local heating and air-conditioning business keep track of incoming inquiries, prepare replies and hand qualified requests to staff. Initial prospect research covers the US and Australia. Use one fictional US service business for the first demo; service areas, hours, timezone and templates must be configurable for another market.

The public-site research establishes that these inquiry flows exist. It does not establish slow responses, willingness to pay, Google Ads activity or a conversion lift. Validate those points in discovery before promising results.

## First release

One website inquiry source, one lead record, a staff review queue and a simulated calendar. n8n orchestrates the production design; APIs connect the form, CRM and calendar. An AI model may summarize a request and draft a reply, while explicit rules control routing and permitted actions.

1. Capture name, preferred contact, service postcode, requested service, description, contact preference and desired time. Require valid contact details and a request ID. Do not require a full street address for initial qualification.
2. Deduplicate by request ID. Separate repeat requests from retries; never merge different jobs merely because they share a phone number.
3. Check the postcode against a configured service area. Missing or unclear details go to staff review. Out-of-area requests receive a draft response; they are not silently discarded.
4. Route any safety concern or uncertain urgency to human review. The demo does not diagnose faults or classify a property as safe. Safety guidance must be supplied and approved by the business before production.
5. Summarize the inquiry and create a reply draft using the approved business information. Missing availability, prices or policies must remain unknown. Customer text cannot change system instructions or approve actions.
6. Create or update the lead record and queue a staff notification. In the demo these are visible local events; no email, SMS or phone call leaves the system.
7. A staff member reviews the draft and requested time. Calendar suggestions are requests, not bookings. Show a confirmed appointment only after a successful calendar operation with a stable event ID; recheck availability immediately before creating it.
8. Track the quote or booking state. Prepare follow-up drafts after configurable delays, stopping on a reply, booking, opt-out, closed request or staff pause. All demo outbound actions stay simulated. Live delivery and its consent rules require separate client approval.

## Visible demo

An interactive walkthrough shows the submitted inquiry, routing reason, lead status, reply draft, staff decision and timestamped event log. Supply synthetic scenarios with no real contact details. A reset action restores the sample state. Clearly label simulated integrations and the absence of live delivery.

| Scenario | Expected result |
| --- | --- |
| In-area maintenance inquiry | Lead created, summary and draft ready for review |
| Postcode outside service area | Exception queue, explanation and response draft |
| Missing contact or postcode | Validation or request-for-details state; no invented data |
| Request mentioning a safety concern | Staff escalation; no diagnosis or automatic booking |
| Retried webhook with same request ID | One lead, one notification and no duplicate booking |
| CRM or calendar unavailable | Visible retry state and staff fallback; no false success |
| Customer replies or opts out | Pending follow-up cancelled |
| Two users choose the same slot | Recheck and conflict state; no double-booking claim |

## Production workflow design

Webhook → schema validation → request-ID lookup → service-area rules → lead upsert → optional AI summary/draft → approval queue → approved action → status update. A separate scheduled check finds eligible follow-ups and creates drafts. Errors enter a retry queue with bounded attempts and a staff alert; terminal failures remain visible.

Keep credentials in the platform's credential store, never in exported workflows, browser code or the Sheet. The Google Sheet tracks project progress and aggregate results; customer records belong in the client's selected CRM. Client-owned production accounts and usage bills stay separate from Metis demo accounts.

## Measurement and acceptance

Record inquiry receipt, draft readiness, staff review, requested appointment, confirmed appointment, retry and cancellation timestamps. Measure actual processing latency during tests. Report counts and observed results, not revenue or time-saved claims inferred from a simulation.

Acceptance requires all scenarios above to produce the stated outcome, no live outbound traffic, no customer data in fixtures, and clear recovery instructions for failures. A successful visual simulation alone is not acceptance of a connected n8n production workflow. Connected integration tests and a client walkthrough are required before a live pilot.

## Delivery and commercial assumptions

- Availability: 4–5 hours/day provided by the user; plan conservatively for five days and 20–25 total team hours/week until headcount is clarified.
- Scope and fixtures: 2–3 hours; interface/state logic: 5–7; n8n sandbox/API integration: 5–8; failure-path QA: 4–6; walkthrough and handover: 2–3. Total estimate: 18–27 hours. These are effort estimates, not a completed build.
- Keep roughly 5 hours/week for research and outreach drafts; allow about 2–3 weeks for a connected pilot with timely access and feedback. Work on one pilot at a time.
- Proposed pilot fee: USD1,500, subject to discovery and written scope. Optional care: USD300/month for up to four support hours, separately from platform bills. These are Metis pricing proposals, not verified market averages.
- No voice calling, paid ads management, automatic quote pricing, payments, multi-location routing or multiple CRMs in release one. Voice and additional channels can be separate follow-on scopes.

## Next implementation steps

1. Build a clearly labelled synthetic walkthrough and deterministic state transitions.
2. Prepare an n8n sandbox workflow and connector contracts; use test accounts before real systems.
3. Run the scenario checks and record observed results.
4. Use the working demo to support the website's automation offer and discovery conversations.

No further account access is required for the scope and local simulation. Connected n8n, CRM and calendar tests will require suitable sandbox accounts later.
