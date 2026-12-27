import { formatScore, formatYears } from "./labels";
import type { Candidate, Criterion, CriterionId, Importance } from "./schemas";
import {
  assessCandidate,
  CLASSIFICATIONS,
  evaluateCriterion,
  isModified,
  type Assessment,
  type Classification,
} from "./scoring";

export type Distribution = Record<Classification, number>;
export type Movement = "up" | "down" | "uncertain";

const IMPORTANCE_LABELS: Record<Importance, string> = {
  must_have: "must-have",
  normal: "normal",
  nice_to_have: "nice-to-have",
};

export function getDistribution(assessments: Assessment[]): Distribution {
  const distribution: Distribution = {
    great_fit: 0,
    good_fit: 0,
    medium_fit: 0,
    no_fit: 0,
    uncertain: 0,
  };
  for (const { classification } of assessments) distribution[classification] += 1;
  return distribution;
}

/** Signed change in candidate count per classification (simulated minus original). */
function getDifference(original: Distribution, simulated: Distribution): Distribution {
  const difference = { ...simulated };
  for (const key of CLASSIFICATIONS) difference[key] -= original[key];
  return difference;
}

/**
 * Direction of a classification change, or null when nothing changed. Uncertain means missing
 * evidence rather than a worse fit, so moving to or from it is neither up nor down.
 */
export function getMovement(original: Classification, simulated: Classification): Movement | null {
  if (original === simulated) return null;
  if (original === "uncertain" || simulated === "uncertain") return "uncertain";
  // CLASSIFICATIONS lists the remaining values from best to worst.
  return CLASSIFICATIONS.indexOf(simulated) < CLASSIFICATIONS.indexOf(original) ? "up" : "down";
}

/** The candidate's evidence for each criterion as short text. */
export function getEvidence(candidate: Candidate): Record<CriterionId, string> {
  const { retailExperienceYears, germanLevel, saturdayAvailability, cashRegisterExperience } = candidate;
  const describe = <T>(value: T | null, format: (value: T) => string) =>
    value === null ? "No evidence" : format(value);

  return {
    retail_experience: describe(retailExperienceYears, formatYears),
    german_proficiency: describe(germanLevel, (level) => level),
    saturday_availability: describe(saturdayAvailability, (value) => (value ? "Available" : "Not available")),
    cash_register_experience: describe(cashRegisterExperience, (value) => (value ? "Yes" : "No")),
  };
}

export function getAssessedCandidates(candidates: Candidate[], criteria: Criterion[]) {
  return candidates.map((candidate) => ({
    ...candidate,
    evidence: getEvidence(candidate),
    assessment: assessCandidate(candidate, criteria),
  }));
}

function describeEvidence(candidate: Candidate, id: Criterion["id"]): string {
  switch (id) {
    case "retail_experience": {
      const years = candidate.retailExperienceYears;
      if (years === null) return "Candidate has no evidence of retail experience.";
      return `Candidate has ${years} ${years === 1 ? "year" : "years"} of retail experience.`;
    }
    case "german_proficiency":
      return candidate.germanLevel === null
        ? "Candidate has no evidence of German proficiency."
        : `Candidate has German proficiency ${candidate.germanLevel}.`;
    case "saturday_availability":
      if (candidate.saturdayAvailability === null) return "Candidate's Saturday availability is unknown.";
      return candidate.saturdayAvailability
        ? "Candidate is available on Saturdays."
        : "Candidate is not available on Saturdays.";
    case "cash_register_experience":
      if (candidate.cashRegisterExperience === null) {
        return "Candidate has no evidence about cash register experience.";
      }
      return candidate.cashRegisterExperience
        ? "Candidate has cash register experience."
        : "Candidate has no cash register experience.";
  }
}

function describeValueChange(before: Criterion, after: Criterion): string {
  if (before.id === "retail_experience" && after.id === "retail_experience") {
    const direction = after.value > before.value ? "increased" : "decreased";
    return `The minimum requirement ${direction} from ${before.value} to ${after.value} years.`;
  }
  // Boolean criteria have a fixed value, so only the German level remains. CEFR codes sort alphabetically.
  const direction = after.value > before.value ? "increased" : "decreased";
  return `The minimum German level ${direction} from ${before.value} to ${after.value}.`;
}

/** How much of the total score each criterion makes up, as a percentage. */
function getScoreShare({ results, maxPoints }: Assessment, id: CriterionId): number {
  const result = results.find((item) => item.criterionId === id);
  return result ? (result.maxPoints * 100) / maxPoints : 0;
}

/** Shows why a candidate can move even though their result for the criterion is unchanged. */
function describeShareChange(before: number, after: number): string[] {
  const [from, to] = [formatScore(before), formatScore(after)];
  if (from === to) return [];
  const effect = after < before ? "more" : "less";
  return [`It now makes up ${to} of the score instead of ${from}, so the other criteria count for ${effect}.`];
}

export function explainChange(
  candidate: Candidate,
  original: Criterion[],
  proposed: Criterion[],
  originalAssessment: Assessment,
  simulatedAssessment: Assessment,
): string[] {
  return proposed.flatMap((after) => {
    const before = original.find((criterion) => criterion.id === after.id);
    if (!before) return [];

    const changes: string[] = [];
    // A new threshold only matters to this candidate if it flips their result.
    if (evaluateCriterion(candidate, before) !== evaluateCriterion(candidate, after)) {
      changes.push(describeValueChange(before, after));
    }
    // Importance changes reweight the score even when the result stays the same.
    if (before.importance !== after.importance) {
      changes.push(
        `${before.label} changed from ${IMPORTANCE_LABELS[before.importance]} to ${IMPORTANCE_LABELS[after.importance]}.`,
        ...describeShareChange(
          getScoreShare(originalAssessment, after.id),
          getScoreShare(simulatedAssessment, after.id),
        ),
      );
    }
    if (changes.length === 0) return [];

    return [[describeEvidence(candidate, after.id), ...changes].join(" ")];
  });
}

export function simulate(candidates: Candidate[], original: Criterion[], proposed: Criterion[]) {
  const comparisons = candidates.map((candidate) => {
    const before = assessCandidate(candidate, original);
    const after = assessCandidate(candidate, proposed);
    const movement = getMovement(before.classification, after.classification);
    const changed = movement !== null;

    return {
      candidateId: candidate.id,
      fullName: candidate.fullName,
      changed,
      movement,
      evidence: getEvidence(candidate),
      original: before,
      simulated: after,
      reasons: changed ? explainChange(candidate, original, proposed, before, after) : [],
    };
  });

  const countMovement = (movement: Movement) =>
    comparisons.filter((comparison) => comparison.movement === movement).length;

  const originalDistribution = getDistribution(comparisons.map((c) => c.original));
  const simulatedDistribution = getDistribution(comparisons.map((c) => c.simulated));

  return {
    totalApplications: candidates.length,
    changedCount: comparisons.filter((c) => c.changed).length,
    movement: {
      up: countMovement("up"),
      down: countMovement("down"),
      uncertain: countMovement("uncertain"),
    },
    modifiedCriterionIds: proposed
      .filter((criterion, index) => isModified(criterion, original[index]))
      .map((criterion) => criterion.id),
    originalDistribution,
    simulatedDistribution,
    difference: getDifference(originalDistribution, simulatedDistribution),
    comparisons,
  };
}
