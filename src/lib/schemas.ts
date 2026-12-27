import { z } from "zod";

export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export const CRITERION_IDS = [
  "retail_experience",
  "german_proficiency",
  "saturday_availability",
  "cash_register_experience",
] as const;

export const cefrSchema = z.enum(CEFR_LEVELS);
export const criterionIdSchema = z.enum(CRITERION_IDS);
export const importanceSchema = z.enum(["must_have", "normal", "nice_to_have"]);

const shared = {
  label: z.string().min(1).max(100),
  importance: importanceSchema,
};

export const criterionSchema = z.discriminatedUnion("id", [
  z.strictObject({
    ...shared,
    id: z.literal("retail_experience"),
    operator: z.literal("gte"),
    value: z.int().min(0).max(40),
  }),
  z.strictObject({
    ...shared,
    id: z.literal("german_proficiency"),
    operator: z.literal("gte"),
    value: cefrSchema,
  }),
  z.strictObject({
    ...shared,
    id: z.literal("saturday_availability"),
    operator: z.literal("equals"),
    value: z.literal(true),
  }),
  z.strictObject({
    ...shared,
    id: z.literal("cash_register_experience"),
    operator: z.literal("equals"),
    value: z.literal(true),
  }),
]);

/** A complete criteria set: every supported criterion exactly once. */
export const criteriaSchema = z
  .array(criterionSchema)
  .superRefine((criteria, context) => {
    for (const id of CRITERION_IDS) {
      const count = criteria.filter((criterion) => criterion.id === id).length;
      if (count === 1) continue;

      const problem = count === 0 ? "Missing" : "Duplicate";
      context.addIssue({ code: "custom", message: `${problem} criterion: ${id}` });
    }
  });

export const candidateSchema = z.strictObject({
  id: z.string().min(1),
  fullName: z.string().min(1),
  retailExperienceYears: z.int().min(0).max(40).nullable(),
  germanLevel: cefrSchema.nullable(),
  saturdayAvailability: z.boolean().nullable(),
  cashRegisterExperience: z.boolean().nullable(),
});

export const candidatesSchema = z
  .array(candidateSchema)
  .refine(
    (candidates) => new Set(candidates.map((c) => c.id)).size === candidates.length,
    "Candidate IDs must be unique",
  );

export const jobFileSchema = z.strictObject({
  job: z.strictObject({
    id: z.string().min(1),
    title: z.string().min(1),
    location: z.string().min(1),
  }),
  criteria: criteriaSchema,
});

export const simulationRequestSchema = z.strictObject({
  criteria: criteriaSchema,
});

export const interpretRequestSchema = z.strictObject({
  instruction: z.string().trim().min(1).max(500),
  criteria: criteriaSchema,
});

export type CriterionId = z.infer<typeof criterionIdSchema>;
export type Importance = z.infer<typeof importanceSchema>;
export type Criterion = z.infer<typeof criterionSchema>;
export type Candidate = z.infer<typeof candidateSchema>;
