import { internalError } from "@/lib/api";
import { candidates, job, originalCriteria } from "@/lib/data";
import { getAssessedCandidates, getDistribution } from "@/lib/simulation";

export async function GET() {
  try {
    const assessed = getAssessedCandidates(candidates, originalCriteria);

    return Response.json({
      job,
      criteria: originalCriteria,
      totalApplications: assessed.length,
      distribution: getDistribution(assessed.map((candidate) => candidate.assessment)),
      candidates: assessed,
    });
  } catch (error) {
    return internalError(error);
  }
}
