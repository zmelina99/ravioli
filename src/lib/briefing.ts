import { z } from "zod";
import { generateStructured } from "./ai";
import { CLASSIFICATION_LABELS, formatYears, IMPORTANCE_LABELS } from "./labels";
import type { Criterion } from "./schemas";
import { CLASSIFICATIONS, isModified } from "./scoring";
import type { simulate } from "./simulation";

type Simulation = ReturnType<typeof simulate>;

const MAX_WORDS = 120;
// Leaves room for thinking, which counts towards the limit.
const MAX_OUTPUT_TOKENS = 2048;

export const briefingSchema = z.object({
  briefing: z
    .string()
    .trim()
    .min(1)
    .refine((text) => text.split(/\s+/).length <= MAX_WORDS, `Must be at most ${MAX_WORDS} words`),
});

export type Briefing = z.infer<typeof briefingSchema>;

const SYSTEM_PROMPT = `You write a short email from a recruiter to a hiring manager, a colleague, about how different screening requirements would affect the applicants for an open role.
The facts are supplied as JSON.

Reading the facts:
- "criteria" lists every screening criterion with its original and proposed requirement and importance. Only criteria with "modified": true would change.
- "fitCategories" gives the number of applicants in each category, originally and with the proposed criteria, and the difference. From best to worst: Great Fit, Good Fit, Medium Fit, No Fit. Uncertain means there is too little information.
- "movement" counts applicants who would move to a better or worse category, or to or from Uncertain. "changedCount" is their total.

Content:
- Say which change you looked at, from what to what. Mention only what differs: never add that a requirement, its importance or a category stays the same, unless in a few words.
- Give only the one or two outcomes that matter most to the hiring manager, with their numbers. Never go through the categories one by one.
- Mention a trade-off or unexpected consequence only if the numbers show one, for example applicants moving in both directions.
- If no applicant would change category, say so plainly.
- End with one specific question about the proposed requirements themselves, such as whether they would work for this role or whether the original ones are essential. When several criteria change, ask about them together or about the one that matters most for the role. Never ask for general feedback, thoughts or approval, or whether to keep, apply or drop the change.

Tone:
- Sound like a person writing to a colleague they work with often: plain, warm and direct, in the first person.
- Use conditional language, such as "would" or "we'd have", so it is clear that this is a proposal. Do not state it separately: avoid words such as "hypothetical", "simulated", "scenario" or "unapplied", and sentences such as "nothing has been applied".
- Avoid technical scoring terms such as weights, points, scores, thresholds or simulation results.
- Phrase requirements naturally: "five years" rather than "at least 5 years", and never quote a requirement of "Yes".
- The three importance levels are distinct, so never swap one for another. Call Must-have "a must-have", Normal "a regular requirement" and Nice-to-have "a nice-to-have".
- Vary the wording and do not say the same thing twice. No filler or formalities, such as hoping the message finds them well.

Rules:
- Use only the supplied facts. Never invent or calculate numbers, and never invent names, motivations or reasons for looking at the change.
- When several criteria change, describe the outcome of the changes together. Never attribute it to one of them.
- Report what would happen without speculating about why, about what applicants are like, or about what the job involves, such as its tasks, shifts or customers. This includes the closing question.
- Never recommend hiring, rejecting or prioritising anyone, and do not argue for or against the change.

Format:
- Start with "Hi," on its own line. Then write three short paragraphs separated by blank lines: the change, the outcome, and the closing question.
- Do not add a subject line, signature or placeholders such as [Name].
- Plain text only, without markdown, bullet points or emoji.
- Write 50 to 80 words, and never 100 or more.

Example of the tone. Its facts are made up, so never reuse them, and do not copy its sentences:

Hi,

I looked at how reducing the minimum retail experience from five to three years would affect our Store Assistant applicants.

We'd have 39 candidates classified as Great Fit instead of 27, while keeping all other requirements unchanged.

Would you be comfortable considering candidates with three years of experience, or is the five-year minimum essential for this role?`;

function describeCriterion(criterion: Criterion) {
  const importance = IMPORTANCE_LABELS[criterion.importance];

  switch (criterion.id) {
    case "retail_experience":
      return {
        requirement: criterion.value === 0 ? "No minimum" : `At least ${formatYears(criterion.value)}`,
        importance,
      };
    case "german_proficiency":
      return { requirement: `At least level ${criterion.value}`, importance };
    default:
      return { requirement: "Yes", importance };
  }
}

/** Everything the model may see: the job, criteria and aggregated counts, never candidate information. */
export function buildFacts(
  jobTitle: string,
  original: Criterion[],
  proposed: Criterion[],
  simulation: Simulation,
) {
  const { totalApplications, changedCount, movement } = simulation;

  return {
    jobTitle,
    criteria: original.map((criterion, index) => ({
      label: criterion.label,
      modified: isModified(proposed[index], criterion),
      original: describeCriterion(criterion),
      proposed: describeCriterion(proposed[index]),
    })),
    totalApplications,
    changedCount,
    movement: {
      betterCategory: movement.up,
      worseCategory: movement.down,
      toOrFromUncertain: movement.uncertain,
    },
    fitCategories: CLASSIFICATIONS.map((key) => ({
      category: CLASSIFICATION_LABELS[key],
      original: simulation.originalDistribution[key],
      proposed: simulation.simulatedDistribution[key],
      difference: simulation.difference[key],
    })),
  };
}

export function writeBriefing(
  jobTitle: string,
  original: Criterion[],
  proposed: Criterion[],
  simulation: Simulation,
  signal?: AbortSignal,
): Promise<Briefing> {
  return generateStructured({
    task: "Briefing",
    schema: briefingSchema,
    system: SYSTEM_PROMPT,
    input: buildFacts(jobTitle, original, proposed, simulation),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    effort: "medium",
    signal,
  });
}
