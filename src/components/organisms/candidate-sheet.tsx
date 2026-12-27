import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/atoms/sheet";
import { ClassificationChange } from "@/components/molecules/classification-change";
import { ScoringTable } from "@/components/molecules/scoring-table";
import type { Criterion, CriterionId } from "@/lib/schemas";
import type { Assessment } from "@/lib/scoring";

/** One candidate as listed on the page, with or without a simulation. */
export type CandidateView = {
  id: string;
  fullName: string;
  evidence: Record<CriterionId, string>;
  original: Assessment;
  simulated: Assessment | null;
  reasons: string[];
};

type CandidateSheetProps = {
  /** Null keeps the sheet closed. */
  candidate: CandidateView | null;
  criteria: Criterion[];
  modifiedCriterionIds: CriterionId[];
  onClose: () => void;
  /** Called once closed, to return focus to the element that opened the sheet. */
  onRestoreFocus: () => void;
};

export function CandidateSheet({
  candidate,
  criteria,
  modifiedCriterionIds,
  onClose,
  onRestoreFocus,
}: CandidateSheetProps) {
  return (
    <Sheet open={candidate !== null} onOpenChange={(open) => !open && onClose()}>
      {candidate && (
        <SheetContent
          className="gap-6 p-4 sm:p-6"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            onRestoreFocus();
          }}
        >
          <SheetHeader className="pr-10">
            <SheetTitle className="text-lg">{candidate.fullName}</SheetTitle>
            <SheetDescription>
              {candidate.simulated ? "Original and simulated assessment" : "Current assessment"}
            </SheetDescription>
            <div className="mt-2">
              <ClassificationChange
                original={candidate.original.classification}
                simulated={candidate.simulated?.classification ?? null}
              />
            </div>
          </SheetHeader>
          {candidate.reasons.length > 0 && (
            <section>
              <h3 className="text-sm font-semibold">Reason for change</h3>
              <ul className="mt-1 flex flex-col gap-1 text-sm text-muted-foreground">
                {candidate.reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h3 className="mb-1 text-sm font-semibold">Scoring breakdown</h3>
            <ScoringTable
              criteria={criteria}
              evidence={candidate.evidence}
              original={candidate.original}
              simulated={candidate.simulated}
              modifiedCriterionIds={modifiedCriterionIds}
            />
          </section>
        </SheetContent>
      )}
    </Sheet>
  );
}
