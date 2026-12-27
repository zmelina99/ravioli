import { useState } from "react";
import { Avatar } from "@/components/atoms/avatar";
import { ClassificationBadge } from "@/components/atoms/classification-badge";
import { Spinner } from "@/components/atoms/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/atoms/table";
import { EmptyState } from "@/components/molecules/empty-state";
import { Pagination } from "@/components/molecules/pagination";
import { Panel } from "@/components/molecules/panel";
import { SelectField } from "@/components/molecules/select-field";
import type { Comparison, Simulation } from "@/lib/api-client";
import { CLASSIFICATION_LABELS } from "@/lib/labels";
import { CLASSIFICATIONS, type Classification } from "@/lib/scoring";

const PAGE_SIZE = 10;

type Filter = Classification | "all";

const FILTER_OPTIONS: { value: Filter; label: string }[] = [
  { value: "all", label: "All classifications" },
  ...CLASSIFICATIONS.map((value) => ({ value, label: CLASSIFICATION_LABELS[value] })),
];

function CandidateRow({ comparison }: { comparison: Comparison }) {
  return (
    <TableRow>
      <TableCell className="align-top">
        <div className="flex items-center gap-3">
          <Avatar name={comparison.fullName} />
          <span className="font-medium">{comparison.fullName}</span>
        </div>
      </TableCell>
      <TableCell className="align-top">
        <ClassificationBadge classification={comparison.original.classification} />
      </TableCell>
      <TableCell className="align-top">
        <ClassificationBadge classification={comparison.simulated.classification} />
      </TableCell>
      <TableCell className="min-w-80 align-top whitespace-normal">
        <ul className="flex flex-col gap-1 text-muted-foreground">
          {comparison.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </TableCell>
    </TableRow>
  );
}

type ChangedCandidatesProps = {
  simulation: Simulation | null;
  updating: boolean;
};

export function ChangedCandidates({ simulation, updating }: ChangedCandidatesProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(0);

  const changed = simulation?.comparisons.filter((comparison) => comparison.changed) ?? [];
  const filtered = changed.filter(
    (comparison) => filter === "all" || comparison.simulated.classification === filter,
  );
  // New results can shorten the list, so keep the page within range.
  const currentPage = Math.min(page, Math.max(0, Math.ceil(filtered.length / PAGE_SIZE) - 1));
  const rows = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  function renderContent() {
    if (!simulation) {
      return updating ? (
        <EmptyState title="Calculating…" description="Comparing candidates against the new criteria." />
      ) : (
        <EmptyState
          title="No criteria changes yet"
          description="Adjust a criterion or describe a change to see which candidates move."
        />
      );
    }
    if (changed.length === 0) {
      return (
        <EmptyState
          title="No candidates change classification"
          description="These criteria give every candidate the same result as before."
        />
      );
    }
    if (filtered.length === 0) {
      return (
        <EmptyState
          title="No candidates match this filter"
          description="Choose another classification to see the other changes."
        />
      );
    }
    return (
      <>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidate</TableHead>
              <TableHead>Original</TableHead>
              <TableHead>Simulated</TableHead>
              <TableHead>Reason for change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((comparison) => (
              <CandidateRow key={comparison.candidateId} comparison={comparison} />
            ))}
          </TableBody>
        </Table>
        <Pagination page={currentPage} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
      </>
    );
  }

  return (
    <Panel
      title={simulation ? `Changed candidates (${simulation.changedCount})` : "Changed candidates"}
      action={
        <div className="flex items-end gap-3">
          {updating && <Spinner label="Updating…" />}
          <SelectField
            label="Simulated classification"
            value={filter}
            options={FILTER_OPTIONS}
            onChange={(value) => {
              setFilter(value);
              setPage(0);
            }}
          />
        </div>
      }
    >
      {renderContent()}
    </Panel>
  );
}
