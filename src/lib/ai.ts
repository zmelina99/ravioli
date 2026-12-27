import { createAnthropic, type AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import { generateText, Output } from "ai";
import type { z } from "zod";

const MODEL_ID = "claude-haiku-5-5";
const TIMEOUT_MS = 20_000;

export class AiUnavailableError extends Error {}

type StructuredRequest<T> = {
  /** Names the task in server logs. */
  task: string;
  schema: z.ZodType<T>;
  system: string;
  input: unknown;
  maxOutputTokens: number;
  effort: AnthropicLanguageModelOptions["effort"];
  /** Cancels the model call, e.g. when the client disconnects. */
  signal?: AbortSignal;
};

/** Asks Claude for output matching `schema`; any failure becomes an AiUnavailableError. */
export async function generateStructured<T>({
  task,
  schema,
  system,
  input,
  maxOutputTokens,
  effort,
  signal,
}: StructuredRequest<T>): Promise<T> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    throw new AiUnavailableError("The AI service is not configured.");
  }

  const timeout = AbortSignal.timeout(TIMEOUT_MS);

  try {
    const { output } = await generateText({
      model: createAnthropic({ apiKey })(MODEL_ID),
      output: Output.object({ schema }),
      system,
      prompt: JSON.stringify(input),
      maxOutputTokens,
      maxRetries: 0,
      abortSignal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      providerOptions: {
        anthropic: { effort } satisfies AnthropicLanguageModelOptions,
      },
    });

    return output;
  } catch (error) {
    // Avoid logging user instructions or sensitive provider responses.
    if (!signal?.aborted) {
      console.error(`${task} failed:`, error instanceof Error ? error.name : "Unknown error");
    }

    throw new AiUnavailableError("The AI service is currently unavailable.");
  }
}
