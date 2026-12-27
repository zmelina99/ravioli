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

const SYSTEM_PROMPT = `You write a short message from a recruiter to a hiring manager about a simulated change to the screening criteria of an open role.
The facts are supplied as JSON.

Reading the facts:
- "criteria" lists every screening criterion with its original and proposed requirement and importance. Only criteria with "modified": true would change.
- "fitCategories" gives the number of applicants in each category, originally and with the proposed criteria, and the difference. From best to worst: Great Fit, Good Fit, Medium Fit, No Fit. Uncertain means there is too little information.
- "movement" counts applicants who would move to a better or worse category, or to or from Uncertain. "changedCount" is their total.

Content:
- Say which changes were explored, making clear they are hypothetical and nothing has been applied.
- Highlight the one to three most meaningful outcomes, with their numbers. Do not walk through every category or mention what stays the same.
- Mention a trade-off or unexpected consequence only if the numbers show one, for example applicants moving in both directions.
- If no applicant would change category, say so plainly.
- End with one question inviting feedback or approval.

Rules:
- Use only the supplied facts. Never invent or calculate numbers, and never invent names, motivations or reasons for exploring the change.
- When several criteria change, describe the outcome of the changes together. Never attribute it to one of them.
- Report what would happen without speculating about why, or about what applicants are like.
- Never recommend hiring, rejecting or prioritising anyone, and do not argue for or against the change.
- Avoid technical scoring terms such as weights, points, scores, thresholds, classifications or simulation results.
- Write naturally, as one colleague to another. No filler, such as hoping the message finds them well.
- Start with "Hi," on its own line. Then write three short paragraphs separated by blank lines: the change explored, the outcome, and the closing question.
- Do not add a subject line, signature or placeholders such as [Name].
- Plain text only, without markdown, bullet points or emoji.
- Write 60 to 90 words.`;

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
