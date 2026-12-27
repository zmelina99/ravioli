import { internalError, parseBody } from "@/lib/api";
import { candidates, originalCriteria } from "@/lib/data";
import { simulationRequestSchema } from "@/lib/schemas";
import { simulate } from "@/lib/simulation";

export async function POST(request: Request) {
  try {
    const body = await parseBody(request, simulationRequestSchema);
    if ("response" in body) return body.response;

    // Keep the job's own order and labels; only values and importance are simulated.
    const proposed = originalCriteria.map((original) => ({
      ...body.data.criteria.find((criterion) => criterion.id === original.id)!,
      label: original.label,
    }));

    return Response.json(simulate(candidates, originalCriteria, proposed));
  } catch (error) {
    return internalError(error);
  }
}
