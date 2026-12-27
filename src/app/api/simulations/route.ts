import { internalError, parseBody } from "@/lib/api";
import { candidates, originalCriteria, toProposedCriteria } from "@/lib/data";
import { simulationRequestSchema } from "@/lib/schemas";
import { simulate } from "@/lib/simulation";

export async function POST(request: Request) {
  try {
    const body = await parseBody(request, simulationRequestSchema);
    if ("response" in body) return body.response;

    const proposed = toProposedCriteria(body.data.criteria);
    return Response.json(simulate(candidates, originalCriteria, proposed));
  } catch (error) {
    return internalError(error);
  }
}
