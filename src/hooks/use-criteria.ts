import { useRef, useState } from "react";
import { postInterpretation } from "@/lib/api-client";
import type { Criterion } from "@/lib/schemas";

type Feedback = { tone: "info" | "error"; message: string };

function isModified(criterion: Criterion, original: Criterion) {
  return criterion.value !== original.value || criterion.importance !== original.importance;
}

/** Proposed criteria, edited manually or through natural language instructions. */
export function useCriteria(original: Criterion[]) {
  const [proposed, setProposed] = useState(original);
  const [interpreting, setInterpreting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [resetCount, setResetCount] = useState(0);
  const controllerRef = useRef<AbortController | null>(null);

  const modifiedCount = proposed.filter((criterion, index) =>
    isModified(criterion, original[index]),
  ).length;

  function update(next: Criterion) {
    setProposed((current) => current.map((item) => (item.id === next.id ? next : item)));
  }

  async function interpret(instruction: string): Promise<boolean> {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setInterpreting(true);
    setFeedback(null);

    try {
      const { status, changes, message } = await postInterpretation(instruction, proposed, controller.signal);
      if (controller.signal.aborted) return false;

      // Merge onto the latest criteria so manual edits made meanwhile survive.
      setProposed((current) =>
        current.map((criterion) => {
          const change = changes.find((item) => item.criterionId === criterion.id);
          if (!change) return criterion;
          const { value = criterion.value, importance = criterion.importance } = change;
          return { ...criterion, value, importance } as Criterion;
        }),
      );

      const fallback = status === "ok" && changes.length === 0 ? "No changes were needed." : null;
      const text = message ?? fallback;
      setFeedback(text ? { tone: "info", message: text } : null);
      return status === "ok";
    } catch (cause) {
      if (!controller.signal.aborted) {
        const reason = (cause as Error).message;
        setFeedback({ tone: "error", message: `${reason} You can still adjust the criteria below.` });
      }
      return false;
    } finally {
      if (controllerRef.current === controller) setInterpreting(false);
    }
  }

  function reset() {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setProposed(original);
    setInterpreting(false);
    setFeedback(null);
    setResetCount((current) => current + 1);
  }

  return { proposed, modifiedCount, interpreting, feedback, resetCount, update, interpret, reset };
}
