import { Button } from "@/components/atoms/button";
import { Shimmer } from "@/components/atoms/shimmer";
import { StatusLabel } from "@/components/atoms/status-label";
import { DistributionChart } from "@/components/molecules/distribution-chart";
import { DistributionTable } from "@/components/molecules/distribution-table";
import { MovementSummary } from "@/components/molecules/movement-summary";
import { Notice } from "@/components/molecules/notice";
import { Panel } from "@/components/molecules/panel";
import { BriefingDialog } from "@/components/organisms/briefing-dialog";
import type { useBriefing } from "@/hooks/use-briefing";
import type { Simulation } from "@/lib/api-client";
import { CLASSIFICATION_LABELS, formatDifference } from "@/lib/labels";
import { CLASSIFICATIONS } from "@/lib/scoring";
import type { Distribution } from "@/lib/simulation";

const ROW_HEIGHT = 64;

type DistributionPanelProps = {
  baseline: Distribution;
  totalApplications: number;
  simulation: Simulation | null;
  updating: boolean;
  error: string | null;
  outdated: boolean;
  briefing: ReturnType<typeof useBriefing>;
  onRetry: () => void;
};

/** Picks the largest of the backend's differences. */
function describeShift({ difference }: Simulation): string {
  const [largest] = [...CLASSIFICATIONS].sort((a, b) => Math.abs(difference[b]) - Math.abs(difference[a]));
  if (difference[largest] === 0) return "Category totals stay the same.";
  return `Largest shift: ${CLASSIFICATION_LABELS[largest]} ${formatDifference(difference[largest])}.`;
}

type SummaryProps = {
  simulation: Simulation | null;
  totalApplications: number;
  updating: boolean;
};

function Summary({ simulation, totalApplications, updating }: SummaryProps) {
  if (!simulation) return `Baseline for ${totalApplications} applications. Change a criterion to compare.`;
  // The previous result may no longer hold while a new one is loading.
  if (simulation.changedCount === 0 && updating) return "Comparing candidates with the new criteria…";
  if (simulation.changedCount === 0) return "No candidate changes classification with these criteria.";

  return (
    <>
      <MovementSummary changedCount={simulation.changedCount} movement={simulation.movement} />
      <p className="mt-0.5 text-muted-foreground">{describeShift(simulation)}</p>
    </>
  );
}

function Legend({ label, className }: { label: string; className: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden="true" className={`size-2.5 rounded-sm ${className}`} />
      {label}
    </span>
  );
}

export function DistributionPanel({
  baseline,
  totalApplications,
  simulation,
  updating,
  error,
  outdated,
  briefing,
  onRetry,
}: DistributionPanelProps) {
  const original = simulation?.originalDistribution ?? baseline;
  const simulated = simulation?.simulatedDistribution ?? null;

  return (
    <Panel
      title="JobFit distribution"
      action={
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <StatusLabel updating={updating} outdated={outdated} />
          <Legend label="Original" className="bg-original" />
          <Legend label="Simulated" className="bg-simulated" />
        </div>
      }
    >
      {error ? (
        <Notice tone="error">
          {error}{" "}
          {outdated && "The results below are for your previous criteria. "}
          <Button variant="link" className="h-auto p-0 text-destructive underline" onClick={onRetry}>
            Try again
          </Button>
        </Notice>
      ) : (
        <Shimmer active={updating}>
          {/* The minimum height fits the longest summary, so results do not push the chart down. */}
          <div
            aria-live="polite"
            className="flex min-h-[78px] flex-col justify-center rounded-md border-l-2 border-l-brand bg-brand-soft px-3 py-2 text-sm sm:min-h-[58px]"
          >
            <Summary simulation={simulation} totalApplications={totalApplications} updating={updating} />
          </div>
        </Shimmer>
      )}
      <BriefingDialog briefing={briefing} disabled={!simulation || updating || error !== null} />
      <Shimmer active={updating} outdated={outdated} className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <DistributionChart original={original} simulated={simulated} rowHeight={ROW_HEIGHT} />
        </div>
        <DistributionTable
          original={original}
          simulated={simulated}
          difference={simulation?.difference ?? null}
          rowHeight={ROW_HEIGHT}
        />
      </Shimmer>
    </Panel>
  );
}
