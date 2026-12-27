import { describe, expect, it } from "vitest";
import type { Candidate, Criterion, Importance } from "./schemas";
import { assessCandidate, classify, getWeights } from "./scoring";

function criteria(saturday: Importance = "must_have"): Criterion[] {
  return [
    { id: "retail_experience", label: "Experience", operator: "gte", value: 5, importance: "normal" },
    { id: "german_proficiency", label: "German", operator: "gte", value: "B2", importance: "normal" },
    { id: "saturday_availability", label: "Saturday", operator: "equals", value: true, importance: saturday },
    { id: "cash_register_experience", label: "Cash", operator: "equals", value: true, importance: "nice_to_have" },
  ];
}

function candidate(evidence: Partial<Candidate> = {}): Candidate {
  return {
    id: "test",
    fullName: "Test Candidate",
    retailExperienceYears: 6,
    germanLevel: "C1",
    saturdayAvailability: true,
    cashRegisterExperience: true,
    ...evidence,
  };
}

describe("classification thresholds", () => {
  const atScore = (score: number) =>
    classify({ score, unknownCount: 0, criteriaCount: 4, hasUnmetMustHave: false });

  it.each([
    [100, "great_fit"],
    [90, "great_fit"],
    [89.99, "good_fit"],
    [65, "good_fit"],
    [64.99, "medium_fit"],
    [45, "medium_fit"],
    [44.99, "no_fit"],
  ])("classifies %s%% as %s", (score, expected) => {
    expect(atScore(score)).toBe(expected);
  });
});

describe("weighting", () => {
  it("makes each tier outweigh all lower tiers combined", () => {
    expect(getWeights(criteria())).toEqual({ nice_to_have: 1, normal: 2, must_have: 6 });
  });

  it("scores earned points against the maximum", () => {
    const result = assessCandidate(candidate({ cashRegisterExperience: false }), criteria());
    expect(result).toMatchObject({ earnedPoints: 10, maxPoints: 11, classification: "great_fit" });
    expect(result.score).toBeCloseTo(90.909);
  });

  it("compares German levels in CEFR order", () => {
    const status = (germanLevel: Candidate["germanLevel"]) =>
      assessCandidate(candidate({ germanLevel }), criteria()).results[1].status;

    expect(status("B1")).toBe("not_met");
    expect(status("B2")).toBe("met");
    expect(status("C2")).toBe("met");
  });
});

describe("mandatory requirements", () => {
  it("rejects an unmet must-have regardless of score", () => {
    const lenient: Criterion[] = criteria().map((criterion) =>
      criterion.id === "cash_register_experience"
        ? { ...criterion, importance: "must_have" }
        : criterion,
    );
    const result = assessCandidate(candidate({ cashRegisterExperience: false }), lenient);

    expect(result.score).toBeGreaterThanOrEqual(45);
    expect(result.classification).toBe("no_fit");
  });

  it("does not automatically reject an unknown must-have", () => {
    const optionalCash: Criterion[] = criteria("normal").map((criterion) =>
      criterion.id === "retail_experience" ? { ...criterion, importance: "must_have" } : criterion,
    );
    const result = assessCandidate(candidate({ retailExperienceYears: null }), optionalCash);

    // 5 of 11 points: the score decides, not the must-have rule.
    expect(result).toMatchObject({ earnedPoints: 5, maxPoints: 11, classification: "medium_fit" });
  });
});

describe("missing evidence", () => {
  it("keeps unknown criteria in the maximum score", () => {
    const result = assessCandidate(candidate({ germanLevel: null }), criteria());
    expect(result).toMatchObject({ earnedPoints: 9, maxPoints: 11 });
  });

  it("is not uncertain when exactly half the criteria are unknown", () => {
    const result = assessCandidate(
      candidate({ germanLevel: null, cashRegisterExperience: null }),
      criteria(),
    );
    expect(result.classification).toBe("good_fit");
  });

  it("is uncertain when more than half are unknown, even with an unmet must-have", () => {
    const result = assessCandidate(
      candidate({
        saturdayAvailability: false,
        retailExperienceYears: null,
        germanLevel: null,
        cashRegisterExperience: null,
      }),
      criteria(),
    );
    expect(result.classification).toBe("uncertain");
  });
});
