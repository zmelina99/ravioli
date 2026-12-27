import candidatesJson from "../data/candidates.json";
import jobJson from "../data/job.json";
import { candidatesSchema, jobFileSchema } from "./schemas";

export const { job, criteria: originalCriteria } = jobFileSchema.parse(jobJson);
export const candidates = candidatesSchema.parse(candidatesJson);
