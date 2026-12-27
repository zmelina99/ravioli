import type { z } from "zod";

type ErrorCode = "invalid_request" | "internal_error" | "ai_unavailable" | "rate_limited";
type ErrorDetail = { path: string; message: string };

export function errorResponse(
  status: number,
  code: ErrorCode,
  message: string,
  details?: ErrorDetail[],
) {
  return Response.json({ error: { code, message, details } }, { status });
}

export function internalError(error: unknown) {
  console.error(error);
  return errorResponse(500, "internal_error", "An unexpected error occurred.");
}

export function rateLimitResponse(waitMs: number) {
  const minutes = Math.ceil(waitMs / 60_000);
  const response = errorResponse(
    429,
    "rate_limited",
    `Too many AI requests. Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
  );
  response.headers.set("retry-after", String(Math.ceil(waitMs / 1000)));
  return response;
}

/** Returns the validated JSON body, or a ready-made 400 response. */
export async function parseBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<{ data: T } | { response: Response }> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { response: errorResponse(400, "invalid_request", "Request body must be valid JSON.") };
  }

  const result = schema.safeParse(body);
  if (result.success) return { data: result.data };

  const details = result.error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
  return { response: errorResponse(400, "invalid_request", "Invalid request.", details) };
}
