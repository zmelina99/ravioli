import { AiUnavailableError } from "@/lib/ai";
import { errorResponse, internalError, parseBody, rateLimitResponse } from "@/lib/api";
import { writeBriefing } from "@/lib/briefing";
import { candidates, job, originalCriteria, toProposedCriteria } from "@/lib/data";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { simulationRequestSchema } from "@/lib/schemas";
import { simulate } from "@/lib/simulation";

export async function POST(request: Request) {
  try {
    const body = await parseBody(request, simulationRequestSchema);
    if ("response" in body) return body.response;

    const proposed = toProposedCriteria(body.data.criteria);
    const simulation = simulate(candidates, originalCriteria, proposed);
    if (simulation.modifiedCriterionIds.length === 0) {
      return errorResponse(400, "invalid_request", "Change at least one criterion first.");
    }

    const waitMs = checkAiRateLimit(request);
    if (waitMs !== null) return rateLimitResponse(waitMs);

    return Response.json(
      await writeBriefing(job.title, originalCriteria, proposed, simulation, request.signal),
    );
  } catch (error) {
    if (error instanceof AiUnavailableError) {
      return errorResponse(503, "ai_unavailable", error.message);
    }
    return internalError(error);
  }
}
