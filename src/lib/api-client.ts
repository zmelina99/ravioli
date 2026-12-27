import type { z } from "zod";
import type { Interpretation } from "./interpret";
import type { Candidate, Criterion, jobFileSchema } from "./schemas";
import type { Assessment } from "./scoring";
import type { Distribution, simulate } from "./simulation";

export type InitialData = {
  job: z.infer<typeof jobFileSchema>["job"];
  criteria: Criterion[];
  totalApplications: number;
  distribution: Distribution;
  candidates: (Candidate & { assessment: Assessment })[];
};

export type Simulation = ReturnType<typeof simulate>;
export type Comparison = Simulation["comparisons"][number];

async function request<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, init);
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
