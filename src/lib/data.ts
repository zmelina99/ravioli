import candidatesJson from "../data/candidates.json";
import jobJson from "../data/job.json";
import { candidatesSchema, jobFileSchema, type Criterion } from "./schemas";

export const { job, criteria: originalCriteria } = jobFileSchema.parse(jobJson);
export const candidates = candidatesSchema.parse(candidatesJson);

/** Keeps the job's own order and labels; only values and importance can be proposed. */
export function toProposedCriteria(criteria: Criterion[]): Criterion[] {
  return originalCriteria.map((original) => ({
    ...criteria.find((criterion) => criterion.id === original.id)!,
    label: original.label,
  }));
}
