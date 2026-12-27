import { useEffect, useState } from "react";
import { fetchInitialData, type InitialData } from "@/lib/api-client";

export function useInitialData() {
  const [data, setData] = useState<InitialData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchInitialData(controller.signal)
      .then(setData)
      .catch((cause: Error) => {
        if (!controller.signal.aborted) setError(cause.message);
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setError(null);
    setAttempt((current) => current + 1);
  }

  return { data, error, retry };
}
