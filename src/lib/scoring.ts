import { CEFR_LEVELS, type Candidate, type Criterion, type CriterionId, type Importance } from "./schemas";

export const CLASSIFICATIONS = [
  "great_fit",
  "good_fit",
  "medium_fit",
  "no_fit",
  "uncertain",
] as const;

export type Classification = (typeof CLASSIFICATIONS)[number];
export type CriterionStatus = "met" | "not_met" | "unknown";
export type CriterionResult = {
  criterionId: CriterionId;
  status: CriterionStatus;
  earnedPoints: number;
  maxPoints: number;
};

export type Assessment = {
  classification: Classification;
  /** Percentage from 0 to 100, unrounded. */
  score: number;
  earnedPoints: number;
  maxPoints: number;
  results: CriterionResult[];
};

export function isModified(criterion: Criterion, original: Criterion): boolean {
  return criterion.value !== original.value || criterion.importance !== original.importance;
}

function toStatus<T>(evidence: T | null, isMet: (value: T) => boolean): CriterionStatus {
  if (evidence === null) return "unknown";
  return isMet(evidence) ? "met" : "not_met";
}

export function evaluateCriterion(candidate: Candidate, criterion: Criterion): CriterionStatus {
  switch (criterion.id) {
    case "retail_experience":
      return toStatus(candidate.retailExperienceYears, (years) => years >= criterion.value);
    case "german_proficiency":
      return toStatus(
        candidate.germanLevel,
        (level) => CEFR_LEVELS.indexOf(level) >= CEFR_LEVELS.indexOf(criterion.value),
      );
    case "saturday_availability":
      return toStatus(candidate.saturdayAvailability, (value) => value === criterion.value);
    case "cash_register_experience":
      return toStatus(candidate.cashRegisterExperience, (value) => value === criterion.value);
  }
}

/** Each tier outweighs all lower tiers combined. */
export function getWeights(criteria: Criterion[]): Record<Importance, number> {
  const count = (importance: Importance) =>
    criteria.filter((criterion) => criterion.importance === importance).length;

  const niceToHave = 1;
  const niceTotal = count("nice_to_have") * niceToHave;
  const normal = niceTotal + 1;
  const mustHave = niceTotal + count("normal") * normal + 1;

  return { nice_to_have: niceToHave, normal, must_have: mustHave };
}

export function classify(input: {
  score: number;
  unknownCount: number;
  criteriaCount: number;
  hasUnmetMustHave: boolean;
}): Classification {
  if (input.unknownCount > input.criteriaCount / 2) return "uncertain";
  if (input.hasUnmetMustHave) return "no_fit";
  if (input.score >= 90) return "great_fit";
  if (input.score >= 65) return "good_fit";
  if (input.score >= 45) return "medium_fit";
  return "no_fit";
}

export function assessCandidate(candidate: Candidate, criteria: Criterion[]): Assessment {
  const weights = getWeights(criteria);
  const results = criteria.map((criterion): CriterionResult => {
    const status = evaluateCriterion(candidate, criterion);
    const maxPoints = weights[criterion.importance];
    return { criterionId: criterion.id, status, earnedPoints: status === "met" ? maxPoints : 0, maxPoints };
  });

  const maxPoints = results.reduce((sum, result) => sum + result.maxPoints, 0);
  const earnedPoints = results.reduce((sum, result) => sum + result.earnedPoints, 0);
  const score = maxPoints === 0 ? 0 : (earnedPoints * 100) / maxPoints;

  const classification = classify({
    score,
    unknownCount: results.filter((result) => result.status === "unknown").length,
    criteriaCount: criteria.length,
    hasUnmetMustHave: criteria.some(
      (criterion, index) => criterion.importance === "must_have" && results[index].status === "not_met",
    ),
  });

  return {
    classification,
    score,
    earnedPoints,
    maxPoints,
    results,
  };
}
