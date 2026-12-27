import { useEffect, useState } from "react";
import { postSimulation, type Simulation } from "@/lib/api-client";
import type { Criterion } from "@/lib/schemas";

const DEBOUNCE_MS = 300;

/** Simulates `criteria` whenever it changes; pass null when nothing is modified. */
export function useSimulation(criteria: Criterion[] | null) {
  const key = criteria ? JSON.stringify(criteria) : null;
  const [result, setResult] = useState<{ key: string; data: Simulation } | null>(null);
  const [failure, setFailure] = useState<{ key: string; message: string } | null>(null);
  const [attempt, setAttempt] = useState(0);

  // Back to the original criteria: forget earlier results (adjusted during render).
  if (key === null && (result || failure)) {
    setResult(null);
    setFailure(null);
  }

  useEffect(() => {
    if (key === null) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await postSimulation(JSON.parse(key) as Criterion[], controller.signal);
        // An aborted request is outdated and must never overwrite newer results.
        if (controller.signal.aborted) return;
        setResult({ key, data });
        setFailure(null);
      } catch (cause) {
        if (!controller.signal.aborted) setFailure({ key, message: (cause as Error).message });
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, attempt]);

  const error = failure && failure.key === key ? failure.message : null;

  const simulation = key === null ? null : (result?.data ?? null);

  return {
    // Previous results stay visible while newer ones are loading.
    simulation,
    updating: key !== null && result?.key !== key && !error,
    error,
    /** The previous results are still shown because the latest request failed. */
    outdated: error !== null && simulation !== null,
    retry: () => {
      setFailure(null);
      setAttempt((current) => current + 1);
    },
  };
}
