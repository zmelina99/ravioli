import { useState } from "react";
import { Avatar } from "@/components/atoms/avatar";
import { Button } from "@/components/atoms/button";
import { ClassificationBadge } from "@/components/atoms/classification-badge";
import { Spinner } from "@/components/atoms/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/atoms/table";
import { EmptyState } from "@/components/molecules/empty-state";
import { Pagination } from "@/components/molecules/pagination";
import { Panel } from "@/components/molecules/panel";
import { SelectField } from "@/components/molecules/select-field";
import type { Comparison, InitialData, Simulation } from "@/lib/api-client";
import { CLASSIFICATION_LABELS } from "@/lib/labels";
import { CLASSIFICATIONS, type Classification } from "@/lib/scoring";

const PAGE_SIZE = 10;

type Filter = Classification | "all";

const FILTER_OPTIONS: { value: Filter; label: string }[] = [
  { value: "all", label: "All classifications" },
  ...CLASSIFICATIONS.map((value) => ({ value, label: CLASSIFICATION_LABELS[value] })),
];

function NameCell({ fullName }: { fullName: string }) {
  return (
    <TableCell className="align-top">
      <div className="flex items-center gap-3">
        <Avatar name={fullName} />
        <span className="font-medium">{fullName}</span>
      </div>
    </TableCell>
  );
}

function ComparisonRow({ comparison }: { comparison: Comparison }) {
  return (
    <TableRow>
      <NameCell fullName={comparison.fullName} />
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

type CandidatesPanelProps = {
  candidates: InitialData["candidates"];
  /** Null until a criterion changes; the panel then lists current candidates. */
  simulation: Simulation | null;
  updating: boolean;
};

export function CandidatesPanel({ candidates, simulation, updating }: CandidatesPanelProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(0);
  const [pagedSimulation, setPagedSimulation] = useState(simulation);

  // New results start from the first page (adjusted during render). A failed request
  // keeps the previous results, so it leaves the page alone.
  if (pagedSimulation !== simulation) {
    setPagedSimulation(simulation);
    setPage(0);
  }

  // Both views share filtering and pagination; only the columns differ.
  const items = simulation
    ? simulation.comparisons
        .filter((comparison) => comparison.changed)
        .map((comparison) => ({
          id: comparison.candidateId,
          classification: comparison.simulated.classification,
          row: <ComparisonRow key={comparison.candidateId} comparison={comparison} />,
        }))
    : candidates.map(({ id, fullName, assessment }) => ({
        id,
        classification: assessment.classification,
        row: (
          <TableRow key={id}>
            <NameCell fullName={fullName} />
            <TableCell>
              <ClassificationBadge classification={assessment.classification} />
            </TableCell>
          </TableRow>
        ),
      }));
  const filtered = items.filter((item) => filter === "all" || item.classification === filter);
  const rows = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const count = filter === "all" ? `${items.length}` : `${filtered.length} of ${items.length}`;

  function changeFilter(value: Filter) {
    setFilter(value);
    setPage(0);
  }

  function renderContent() {
    if (simulation && items.length === 0) {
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
          description="Choose another classification or clear the filter."
          action={
            <Button variant="outline" size="sm" className="bg-card" onClick={() => changeFilter("all")}>
              Clear filter
            </Button>
          }
        />
      );
    }
    return (
      <>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidate</TableHead>
              {simulation ? (
                <>
                  <TableHead>Original</TableHead>
                  <TableHead>Simulated</TableHead>
                  <TableHead>Reason for change</TableHead>
                </>
              ) : (
                <TableHead>Current classification</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((item) => item.row)}
          </TableBody>
        </Table>
        <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
      </>
    );
  }

  return (
    <Panel
      title={`${simulation ? "Affected" : "Current"} candidates (${count})`}
      action={
        <div className="flex items-end gap-3">
          {updating && <Spinner label="Updating…" />}
          <SelectField
            label={simulation ? "Simulated classification" : "Current classification"}
            value={filter}
            options={FILTER_OPTIONS}
            onChange={changeFilter}
          />
        </div>
      }
    >
      {renderContent()}
    </Panel>
  );
}
