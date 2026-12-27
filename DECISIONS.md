# Technical decisions

## 1. Next.js as a full-stack framework

Use Next.js App Router and Route Handlers to keep the frontend
and backend within a single application.

This reduces setup overhead, simplifies deployment and allows
sharing TypeScript types and validation schemas.

## 2. Synthetic data and local JSON storage

Use a fixed dataset of synthetic candidates with structured
evidence extracted from hypothetical applications.

This makes simulations reproducible and avoids introducing
persistence, external integrations or personal candidate data.

The prototype assumes that evidence extraction has already
taken place.

## 3. Deterministic scoring engine

Implement candidate evaluation and scoring as pure TypeScript
functions, following PastaHR's publicly documented JobFit rules
where available.

Reusing structured candidate evidence allows criteria changes
to be evaluated without additional LLM calls, reducing latency
and inference costs while ensuring reproducible results.

Any assumptions about undocumented scoring behavior should
be explicitly documented.

## 4. AI for natural language interpretation

Use Claude through the Vercel AI SDK to translate natural
language requests into structured criteria changes.

Validate the generated output with Zod before applying it
to the simulation.

The scoring engine remains independent of the AI layer.
The entire simulation must remain usable without AI access.

## 5. Non-destructive simulations

Keep the original screening criteria and candidate assessments
unchanged throughout the simulation.

Proposed changes exist only within the current session and
can be reset at any time.

The prototype does not modify real applications or persist
changes to a recruiting system.

## 6. Server-side simulation and aggregation

All scoring, candidate comparisons, distribution calculations
and business metrics are computed server-side.

This establishes a single authoritative source for business
logic and ensures consistency across consumers, independently
of how data is displayed or paginated.

The frontend manages user interactions and presentation state.

The trade-off is additional network latency, mitigated through
debouncing and cancellation of outdated requests.

## 7. Scoring and simulation assumptions

- Uncertain takes precedence over every other classification,
  including an unmet must-have.
- All four criteria are always present. Making one "optional"
  means lowering it to nice-to-have, so it still counts slightly.
- Boolean criteria only accept `true`; only their importance
  can change.
- Criterion labels always come from `job.json`.
- Distribution differences are signed counts (simulated minus
  original).
- Explanations are only generated for candidates whose
  classification changed. Importance changes are listed because
  reweighting alone can move a candidate. They state how the
  criterion's share of the score changed, because relaxing a
  criterion a candidate meets can lower their classification.
- Movement up or down follows Great > Good > Medium > No Fit.
  Uncertain has no rank, so changes to or from it are counted
  separately. With fixed evidence and four constant criteria this
  count is currently always zero.

## 8. AI SDK version and model

Use AI SDK 6, because AI SDK 7 requires Node 22 and the project
runs on Node 20. Interpretation uses `claude-haiku-5-5` at low
effort: the task is narrow and every change is re-validated
against the criterion schema.

## 9. Frontend structure

Components follow atomic design: `atoms` (including the shadcn/ui
primitives), `molecules`, `organisms` and `templates`, with
`app/page.tsx` as the page level. State is local React state in
small hooks. The UI is light theme only.

The browser compares proposed and original criteria to mark
modifications, filters and paginates the current or changed candidates, and
highlights the largest backend-provided difference. All scoring,
movement counts, points breakdowns and distributions come from the
API.

## 10. AI briefings for hiring managers

Briefings are generated only on request, shown as an editable draft
and never sent by the app. The server re-runs the simulation and gives
Claude the job title, criteria, category counts and movement counts,
never candidate information. Causes are not supplied, so the prompt
forbids claiming any.

Interpretation and briefings share one Claude helper (`lib/ai.ts`). A
briefing over 120 words is rejected and reported as unavailable; the
prompt asks for 60 to 90 so that this is rare.

## 11. Rate limits on AI endpoints

Interpretation and briefings are public and cost money, so they share
one limit: 20 requests per IP address and 100 in total per 10 minutes.
Only valid requests that would reach Claude are counted.

`lib/rate-limit.ts` keeps its counts in memory, which avoids external
infrastructure. Each server instance therefore counts separately, and
counts are lost on restart. It is a second line of defence, to be
combined with a Vercel Firewall rate limit rule covering
`/api/criteria/interpret` and `/api/simulations/briefing`, and a spend
limit on the Anthropic account.
