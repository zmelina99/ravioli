import type { z } from "zod";
import type { Briefing } from "./briefing";
import type { Interpretation } from "./interpret";
import type { Criterion, jobFileSchema } from "./schemas";
import type { Distribution, getAssessedCandidates, simulate } from "./simulation";

export type InitialData = {
  job: z.infer<typeof jobFileSchema>["job"];
  criteria: Criterion[];
  totalApplications: number;
  distribution: Distribution;
  candidates: ReturnType<typeof getAssessedCandidates>;
};

export type Simulation = ReturnType<typeof simulate>;

async function request<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, init).catch((cause) => {
    if (init.signal?.aborted) throw cause;
    throw new Error("Could not reach the server. Check your connection.");
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message ?? "Something went wrong. Please try again.");
  }
  return (await response.json()) as T;
}

function post<T>(url: string, body: unknown, signal: AbortSignal) {
  return request<T>(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
}

export const fetchInitialData = (signal: AbortSignal) =>
  request<InitialData>("/api/candidates", { signal });

export const postSimulation = (criteria: Criterion[], signal: AbortSignal) =>
  post<Simulation>("/api/simulations", { criteria }, signal);

export const postInterpretation = (instruction: string, criteria: Criterion[], signal: AbortSignal) =>
  post<Interpretation>("/api/criteria/interpret", { instruction, criteria }, signal);

export const postBriefing = (criteria: Criterion[], signal: AbortSignal) =>
  post<Briefing>("/api/simulations/briefing", { criteria }, signal);
