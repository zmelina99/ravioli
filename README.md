# Ravioli

A small prototype, inspired by PastaHR's JobFit screening, that lets
recruiters change screening criteria and see how candidate assessments
would shift before committing to anything.

**Live demo:** https://ravioli-psi.vercel.app

All candidates are synthetic. Nothing is saved or sent.

## What it does

- Adjust criteria with the controls, or describe a change in plain
  language ("Lower German to B1").
- Compare the original and simulated JobFit distributions.
- See which candidates are affected, and why, with a scoring breakdown.
- Generate an editable briefing for the hiring manager.

## How it works

Scoring is deterministic TypeScript that runs on the server. Claude only
translates instructions into criteria changes, which are validated with
Zod, and drafts briefings from aggregated counts. It never scores
candidates or sees their data, and the simulator works without it.

Built with Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, Recharts
and the Vercel AI SDK. See [DECISIONS.md](DECISIONS.md) for the reasoning
behind the main choices.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

For the AI features, add an Anthropic API key to `.env.local`:

```bash
ANTHROPIC_API_KEY=your-key
```

## Checks

```bash
npm test
npm run typecheck
npm run lint
```
