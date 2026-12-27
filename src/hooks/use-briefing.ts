import { useEffect, useRef, useState } from "react";
import { postBriefing } from "@/lib/api-client";
import type { Criterion } from "@/lib/schemas";

type State = { key: string } & (
  | { status: "loading" }
  | { status: "done"; text: string }
  | { status: "error"; message: string }
);

/** Writes an editable briefing about `criteria` on request; pass null when nothing is modified. */
export function useBriefing(criteria: Criterion[] | null) {
  const key = criteria ? JSON.stringify(criteria) : null;
  const [state, setState] = useState<State | null>(null);
  const [open, setOpen] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  // The criteria changed: forget the previous briefing (adjusted during render).
  if (state && state.key !== key) {
    setState(null);
    setOpen(false);
  }

  useEffect(() => () => controllerRef.current?.abort(), [key]);

  async function generate() {
    if (!criteria || key === null) return;

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setState({ key, status: "loading" });

    try {
      const { briefing } = await postBriefing(criteria, controller.signal);
      if (!controller.signal.aborted) setState({ key, status: "done", text: briefing });
    } catch (cause) {
      if (!controller.signal.aborted) setState({ key, status: "error", message: (cause as Error).message });
    }
  }

  function changeOpen(next: boolean) {
    setOpen(next);
    // A finished briefing is kept, so closing the dialog never loses edits.
    if (state?.status === "done") return;
    if (next) {
      void generate();
    } else {
      controllerRef.current?.abort();
      setState(null);
    }
  }

  function edit(text: string) {
    setState((current) => (current?.status === "done" ? { ...current, text } : current));
  }

  return { state, open, changeOpen, generate, edit };
}
