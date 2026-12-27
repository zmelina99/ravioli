@AGENTS.md

# Ravioli

## Project overview

Ravioli is a small, exploratory prototype inspired by PastaHR's
JobFit screening workflow.

It allows recruiters to simulate changes to screening criteria
and preview their impact on candidate assessments before
committing to those changes.

This is a time-boxed prototype, intended to be built in a few
hours. Keep the implementation simple, clean and intentional.

## Tech stack

- Next.js (App Router)
- React and TypeScript
- Tailwind CSS and shadcn/ui
- Recharts for data visualization
- Zod for runtime validation
- Vercel AI SDK with Anthropic Claude
- Vitest for unit testing
- Local JSON files with synthetic candidate data

## Engineering principles

- Prefer simplicity over abstraction.
- Avoid premature optimization and unnecessary dependencies.
- Keep functions small, readable and focused.
- Use strict TypeScript. Avoid `any`.
- Keep business logic independent of UI components.
- Prefer local React state over external state management.
- Use native Next.js capabilities whenever possible.
- Do not introduce a database, authentication or external
  infrastructure.
- Do not build functionality outside the agreed scope.

## AI principles

- Use AI to interpret natural language into structured criteria.
- Keep scoring and simulation entirely deterministic.
- Validate AI-generated outputs with Zod.
- Never delegate numerical calculations to an LLM.
- Keep API keys and AI calls server-side.

## UI principles

- Design for professional, everyday use by recruiters.
- Prioritize clarity, visual hierarchy and usability.
- Use consistent typography, spacing and colors.
- Avoid excessive decoration, gradients and unnecessary animations.
- Make the impact of criteria changes immediately understandable.

## Development workflow

- Read BACKLOG.md before starting a task.
- Consult DECISIONS.md for existing technical decisions.
- Implement one task at a time.
- Write unit tests for core business logic.
- Run linting, type checking and relevant tests after changes.
- Update BACKLOG.md when a task is completed.
- Record significant architectural decisions in DECISIONS.md.
- Ask before introducing significant architectural changes.
- Do not commit or push unless explicitly requested.