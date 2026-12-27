import type { Candidate, Criterion, Importance } from "./schemas";
import {
  assessCandidate,
  CLASSIFICATIONS,
  evaluateCriterion,
  type Assessment,
  type Classification,
} from "./scoring";

export type Distribution = Record<Classification, number>;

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

export function getAssessedCandidates(candidates: Candidate[], criteria: Criterion[]) {
  return candidates.map((candidate) => ({
    ...candidate,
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

export function explainChange(
  candidate: Candidate,
  original: Criterion[],
  proposed: Criterion[],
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
    const changed = before.classification !== after.classification;

    return {
      candidateId: candidate.id,
      fullName: candidate.fullName,
      changed,
      original: before,
      simulated: after,
      reasons: changed ? explainChange(candidate, original, proposed) : [],
    };
  });

  const originalDistribution = getDistribution(comparisons.map((c) => c.original));
  const simulatedDistribution = getDistribution(comparisons.map((c) => c.simulated));

  return {
    totalApplications: candidates.length,
    changedCount: comparisons.filter((c) => c.changed).length,
    originalDistribution,
    simulatedDistribution,
    difference: getDifference(originalDistribution, simulatedDistribution),
    comparisons,
  };
}
