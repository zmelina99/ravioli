# Backlog

## Done

- [x] Backend API: synthetic data, deterministic scoring engine,
  `GET /api/candidates`, `POST /api/simulations`,
  `POST /api/criteria/interpret`, scoring unit tests.

- [x] Frontend: single-page simulator (criteria panel, JobFit
  distribution, changed candidates).

- [x] Candidate movement summary, candidate detail panel with
  scoring breakdown, and mobile layout.

- [x] Tried natural language interpretation against the real
  Anthropic API.

- [x] "Generate briefing": an editable message to the hiring manager
  about the simulated changes (`POST /api/simulations/briefing`).

- [x] Fixes from testing the deployed site: rate limits on the AI
  endpoints, clearer reasons when reweighting moves a candidate,
  AI messages cleared by manual edits, and failed simulations
  marked as outdated.

- [x] Vercel Firewall rate limit rule for the AI endpoints: 30 requests
  per IP address per 10 minutes (see DECISIONS.md, section 11).
