import { useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Avatar } from "@/components/atoms/avatar";
import { Button } from "@/components/atoms/button";
import { ClassificationBadge } from "@/components/atoms/classification-badge";
import { Shimmer } from "@/components/atoms/shimmer";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/atoms/table";
import { StatusLabel } from "@/components/atoms/status-label";
import { ClassificationChange } from "@/components/molecules/classification-change";
import { EmptyState } from "@/components/molecules/empty-state";
import { Pagination } from "@/components/molecules/pagination";
import { Panel } from "@/components/molecules/panel";
import { SelectField } from "@/components/molecules/select-field";
import { CandidateSheet, type CandidateView } from "@/components/organisms/candidate-sheet";
import type { InitialData, Simulation } from "@/lib/api-client";
import { CLASSIFICATION_LABELS } from "@/lib/labels";
import type { Criterion } from "@/lib/schemas";
import { CLASSIFICATIONS, type Classification } from "@/lib/scoring";

const PAGE_SIZE = 10;

type Filter = Classification | "all";

const FILTER_OPTIONS: { value: Filter; label: string }[] = [
  { value: "all", label: "All classifications" },
  ...CLASSIFICATIONS.map((value) => ({ value, label: CLASSIFICATION_LABELS[value] })),
];

const NONE_CHANGED_MESSAGE = {
  title: "No candidates change classification",
  description: "These criteria give every candidate the same result as before.",
};
const NO_MATCH_MESSAGE = {
  title: "No candidates match this filter",
  description: "Choose another classification or clear the filter.",
};
/** Shown instead of the messages above until the pending results confirm them. */
const PENDING_MESSAGE = {
  title: "Checking candidates…",
  description: "This list will update when the new results are ready.",
};

type CandidateItemProps = {
  candidate: CandidateView;
  /** Receives the element that should regain focus when the details close. */
  onOpen: (id: string, opener: HTMLElement | null) => void;
};

/** The button makes the row keyboard accessible; its clicks bubble up to the row handler. */
function CandidateRow({ candidate, onOpen }: CandidateItemProps) {
  const { id, fullName, original, simulated, reasons } = candidate;

  return (
    <TableRow
      className="cursor-pointer has-focus-visible:bg-muted/50"
      onClick={(event) => onOpen(id, event.currentTarget.querySelector("button"))}
    >
      <TableCell className="align-top">
        <div className="flex items-center gap-3">
          <Avatar name={fullName} />
          <button
            type="button"
            aria-haspopup="dialog"
            className="cursor-pointer rounded-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {fullName}
          </button>
        </div>
      </TableCell>
      <TableCell className={simulated ? "align-top" : undefined}>
        <ClassificationBadge classification={original.classification} />
      </TableCell>
      {simulated && (
        <>
          <TableCell className="align-top">
            <ClassificationBadge classification={simulated.classification} />
          </TableCell>
          <TableCell className="min-w-80 align-top whitespace-normal">
            <ul className="flex flex-col gap-1 text-muted-foreground">
              {reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </TableCell>
        </>
      )}
      <TableCell className="w-8">
        <ChevronRight aria-hidden="true" className="ml-auto size-4 text-muted-foreground/60" />
      </TableCell>
    </TableRow>
  );
}

/** Mobile counterpart of CandidateRow. */
function CandidateCard({ candidate, onOpen }: CandidateItemProps) {
  const { id, fullName, original, simulated } = candidate;

  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        className="flex w-full cursor-pointer items-center gap-3 rounded-md border p-3 text-left text-sm transition-colors outline-none hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
        onClick={(event) => onOpen(id, event.currentTarget)}
      >
        <Avatar name={fullName} />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="font-medium break-words">{fullName}</span>
          <ClassificationChange
            original={original.classification}
            simulated={simulated?.classification ?? null}
          />
        </span>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </button>
    </li>
  );
}

type CandidatesPanelProps = {
  criteria: Criterion[];
  candidates: InitialData["candidates"];
  /** Null until a criterion changes; the panel then lists current candidates. */
  simulation: Simulation | null;
  updating: boolean;
  outdated: boolean;
};

export function CandidatesPanel({ criteria, candidates, simulation, updating, outdated }: CandidatesPanelProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [pagedSimulation, setPagedSimulation] = useState(simulation);

  // New results start from the first page (adjusted during render). A failed request
  // keeps the previous results, so it leaves the page alone.
  if (pagedSimulation !== simulation) {
    setPagedSimulation(simulation);
    setPage(0);
  }

  // Both views share filtering, pagination and details; only the columns differ.
  const views: (CandidateView & { listed: boolean })[] = simulation
    ? simulation.comparisons.map(({ candidateId, changed, ...comparison }) => ({
        ...comparison,
        id: candidateId,
        listed: changed,
      }))
    : candidates.map(({ id, fullName, evidence, assessment }) => ({
        id,
        fullName,
        evidence,
        original: assessment,
        simulated: null,
        reasons: [],
        listed: true,
      }));
  const items = views.filter((view) => view.listed);
  const filtered = items.filter(
    ({ original, simulated }) => filter === "all" || (simulated ?? original).classification === filter,
  );
  const rows = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const count = filter === "all" ? `${items.length}` : `${filtered.length} of ${items.length}`;

  function openDetails(id: string, opener: HTMLElement | null) {
    openerRef.current = opener;
    setSelectedId(id);
  }

  function changeFilter(value: Filter) {
    setFilter(value);
    setPage(0);
  }

  function renderContent() {
    if (filtered.length === 0) {
      const noneChanged = simulation !== null && items.length === 0;
      return (
        <Shimmer active={updating} outdated={outdated}>
          <EmptyState
            {...(updating ? PENDING_MESSAGE : noneChanged ? NONE_CHANGED_MESSAGE : NO_MATCH_MESSAGE)}
            action={
              !noneChanged && (
                <Button variant="outline" size="sm" className="bg-card" onClick={() => changeFilter("all")}>
                  Clear filter
                </Button>
              )
            }
          />
        </Shimmer>
      );
    }
    return (
      <>
        <Shimmer active={updating} outdated={outdated}>
          <ul className="flex flex-col gap-2 md:hidden">
            {rows.map((candidate) => (
              <CandidateCard key={candidate.id} candidate={candidate} onOpen={openDetails} />
            ))}
          </ul>
          <div className="hidden md:block">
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
                  <TableHead className="w-8">
                    <span className="sr-only">Details</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((candidate) => (
                  <CandidateRow key={candidate.id} candidate={candidate} onOpen={openDetails} />
                ))}
              </TableBody>
            </Table>
          </div>
        </Shimmer>
        <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
      </>
    );
  }

  return (
    <Panel
      title={`${simulation ? "Affected" : "Current"} candidates (${count})`}
      action={
        <div className="flex items-end gap-3">
          <StatusLabel updating={updating} outdated={outdated} />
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
      <CandidateSheet
        candidate={views.find((view) => view.id === selectedId) ?? null}
        criteria={criteria}
        modifiedCriterionIds={simulation?.modifiedCriterionIds ?? []}
        onClose={() => setSelectedId(null)}
        onRestoreFocus={() => openerRef.current?.focus()}
      />
    </Panel>
  );
}
