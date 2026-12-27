import { describe, expect, it } from "vitest";
import type { Candidate, Criterion } from "./schemas";
import { getEvidence, getMovement, simulate } from "./simulation";

const original: Criterion[] = [
  { id: "retail_experience", label: "Experience", operator: "gte", value: 5, importance: "normal" },
  { id: "german_proficiency", label: "German", operator: "gte", value: "B2", importance: "normal" },
  { id: "saturday_availability", label: "Saturday", operator: "equals", value: true, importance: "must_have" },
  { id: "cash_register_experience", label: "Cash", operator: "equals", value: true, importance: "nice_to_have" },
];

function candidate(id: string, evidence: Partial<Candidate> = {}): Candidate {
  return {
    id,
    fullName: id,
    retailExperienceYears: 6,
    germanLevel: "C1",
    saturdayAvailability: true,
    cashRegisterExperience: true,
    ...evidence,
  };
}

const noEvidence = {
  retailExperienceYears: null,
  germanLevel: null,
  saturdayAvailability: null,
  cashRegisterExperience: null,
};

describe("getMovement", () => {
  it.each([
    ["good_fit", "great_fit", "up"],
    ["no_fit", "medium_fit", "up"],
    ["great_fit", "no_fit", "down"],
    ["good_fit", "good_fit", null],
    ["uncertain", "great_fit", "uncertain"],
    ["no_fit", "uncertain", "uncertain"],
    ["uncertain", "uncertain", null],
  ] as const)("%s to %s is %s", (before, after, expected) => {
    expect(getMovement(before, after)).toBe(expected);
  });
});

describe("simulate", () => {
  const candidates = [
    candidate("experienced", { retailExperienceYears: 9 }),
    candidate("junior"),
    candidate("weekday", { retailExperienceYears: 9, saturdayAvailability: false }),
    candidate("empty", noEvidence),
  ];
  // Stricter on experience, more lenient on Saturdays.
  const proposed = original.map((criterion): Criterion => {
    if (criterion.id === "retail_experience") return { ...criterion, value: 8 };
    if (criterion.id === "saturday_availability") return { ...criterion, importance: "normal" };
    return criterion;
  });
  const result = simulate(candidates, original, proposed);

  it("counts movements that add up to the changed candidates", () => {
    expect(result.movement).toEqual({ up: 1, down: 1, uncertain: 0 });
    expect(result.changedCount).toBe(2);
  });

  it("reports only the modified criteria", () => {
    expect(result.modifiedCriterionIds).toEqual(["retail_experience", "saturday_availability"]);
    expect(simulate(candidates, original, original).modifiedCriterionIds).toEqual([]);
  });

  it("explains how a new importance shifts the score", () => {
    const relaxed = original.map((criterion): Criterion =>
      criterion.id === "saturday_availability" ? { ...criterion, importance: "normal" } : criterion,
    );
    const { comparisons } = simulate([candidate("a", { retailExperienceYears: 1, cashRegisterExperience: false })], original, relaxed);

    // Relaxing a criterion the candidate meets makes the unmet ones weigh more.
    expect(comparisons[0].movement).toBe("down");
    expect(comparisons[0].reasons).toEqual([
      "Candidate is available on Saturdays. Saturday changed from must-have to normal. It now makes up 28.6% of the score instead of 54.5%, so the other criteria count for more.",
    ]);
  });

  it("returns a points breakdown that adds up to the totals", () => {
    const { simulated } = result.comparisons[1];
    expect(simulated.results.map(({ earnedPoints, maxPoints }) => [earnedPoints, maxPoints])).toEqual([
      [0, 2],
      [2, 2],
      [2, 2],
      [1, 1],
    ]);
    expect(simulated).toMatchObject({ earnedPoints: 5, maxPoints: 7 });
  });
});

describe("getEvidence", () => {
  it("describes known and missing evidence", () => {
    expect(getEvidence(candidate("known", { retailExperienceYears: 1, saturdayAvailability: false }))).toEqual({
      retail_experience: "1 year",
      german_proficiency: "C1",
      saturday_availability: "Not available",
      cash_register_experience: "Yes",
    });
    expect(new Set(Object.values(getEvidence(candidate("unknown", noEvidence))))).toEqual(new Set(["No evidence"]));
  });
});
