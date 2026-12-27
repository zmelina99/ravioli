import { ArrowRight } from "lucide-react";
import { ClassificationBadge } from "@/components/atoms/classification-badge";
import type { Classification } from "@/lib/scoring";

type ClassificationChangeProps = {
  original: Classification;
  /** Null when there is no simulation; only the original is shown. */
  simulated: Classification | null;
};

export function ClassificationChange({ original, simulated }: ClassificationChangeProps) {
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="sr-only">{simulated ? "Original:" : "Current:"}</span>
      <ClassificationBadge classification={original} />
      {simulated && (
        <>
          <ArrowRight aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span className="sr-only">Simulated:</span>
          <ClassificationBadge classification={simulated} />
        </>
      )}
    </span>
  );
}
