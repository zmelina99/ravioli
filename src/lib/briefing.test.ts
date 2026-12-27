import { describe, expect, it } from "vitest";
import { briefingSchema, buildFacts } from "./briefing";
import type { Candidate, Criterion } from "./schemas";
import { simulate } from "./simulation";

const original: Criterion[] = [
  { id: "retail_experience", label: "Experience", operator: "gte", value: 5, importance: "normal" },
  { id: "german_proficiency", label: "German", operator: "gte", value: "B2", importance: "normal" },
  { id: "saturday_availability", label: "Saturday", operator: "equals", value: true, importance: "must_have" },
  { id: "cash_register_experience", label: "Cash", operator: "equals", value: true, importance: "nice_to_have" },
];
const proposed = original.map(
  (criterion): Criterion => (criterion.id === "retail_experience" ? { ...criterion, value: 8 } : criterion),
);

function candidate(id: string, retailExperienceYears: number): Candidate {
  return {
    id: `id-${id}`,
    fullName: `Name ${id}`,
    retailExperienceYears,
    germanLevel: "C1",
    saturdayAvailability: true,
    cashRegisterExperience: true,
  };
}

describe("buildFacts", () => {
  const simulation = simulate([candidate("junior", 6), candidate("senior", 9)], original, proposed);
  const facts = buildFacts("Store Assistant", original, proposed, simulation);

  it("never includes individual candidate information", () => {
    expect(JSON.stringify(facts)).not.toMatch(/Name |id-|candidateId|fullName|evidence/);
  });

  it("describes the job, the modified criteria and the outcome", () => {
    expect(facts).toMatchObject({ jobTitle: "Store Assistant", totalApplications: 2, changedCount: 1 });
    expect(facts.criteria.map(({ modified }) => modified)).toEqual([true, false, false, false]);
    expect(facts.criteria[0]).toMatchObject({
      original: { requirement: "At least 5 years" },
      proposed: { requirement: "At least 8 years" },
    });
    expect(facts.movement).toEqual({ betterCategory: 0, worseCategory: 1, toOrFromUncertain: 0 });
    expect(facts.fitCategories[0]).toEqual({ category: "Great Fit", original: 2, proposed: 1, difference: -1 });
  });
});

describe("briefingSchema", () => {
  const isValid = (words: number) =>
    briefingSchema.safeParse({ briefing: Array(words).fill("word").join(" ") }).success;

  it("requires 1 to 120 words", () => {
    expect([0, 1, 120, 121].map(isValid)).toEqual([false, true, true, false]);
  });
});
