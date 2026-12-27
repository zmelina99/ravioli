import { AiUnavailableError } from "@/lib/ai";
import { errorResponse, internalError, parseBody } from "@/lib/api";
import { interpretInstruction } from "@/lib/interpret";
import { interpretRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const body = await parseBody(request, interpretRequestSchema);
    if ("response" in body) return body.response;

    const { instruction, criteria } = body.data;
    return Response.json(await interpretInstruction(instruction, criteria));
  } catch (error) {
    if (error instanceof AiUnavailableError) {
      return errorResponse(503, "ai_unavailable", error.message);
    }
    return internalError(error);
  }
}
