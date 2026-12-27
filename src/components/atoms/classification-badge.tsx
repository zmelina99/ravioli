import { CLASSIFICATION_LABELS } from "@/lib/labels";
import type { Classification } from "@/lib/scoring";
import { Badge } from "./badge";

const STYLES: Record<Classification, string> = {
  great_fit: "border-emerald-200 bg-emerald-50 text-emerald-800",
  good_fit: "border-sky-200 bg-sky-50 text-sky-800",
  medium_fit: "border-amber-200 bg-amber-50 text-amber-800",
  no_fit: "border-rose-200 bg-rose-50 text-rose-800",
  uncertain: "border-stone-300 bg-stone-100 text-stone-700",
};

export function ClassificationBadge({ classification }: { classification: Classification }) {
  return (
    <Badge variant="outline" className={STYLES[classification]}>
      {CLASSIFICATION_LABELS[classification]}
    </Badge>
  );
}
