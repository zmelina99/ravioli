import { cn } from "cn";
import { Badge } from "@/components/atoms/badge";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/atoms/table";
import { formatScore } from "@/lib/labels";
import type { Criterion, CriterionId } from "@/lib/schemas";
import type { Assessment } from "@/lib/scoring";

type ScoringTableProps = {
  criteria: Criterion[];
  evidence: Record<CriterionId, string>;
  original: Assessment;
  simulated: Assessment | null;
  modifiedCriterionIds: CriterionId[];
};

const formatPoints = ({ earnedPoints, maxPoints }: { earnedPoints: number; maxPoints: number }) =>
  `${earnedPoints} / ${maxPoints}`;

/** Points per criterion, exactly as calculated by the backend. */
export function ScoringTable({ criteria, evidence, original, simulated, modifiedCriterionIds }: ScoringTableProps) {
  const assessments = simulated ? [original, simulated] : [original];

  function pointsFor(assessment: Assessment, id: CriterionId) {
    const result = assessment.results.find((item) => item.criterionId === id);
    return result ? formatPoints(result) : "—";
  }

  return (
    <Table className="text-xs tabular-nums sm:text-sm">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Criterion</TableHead>
          <TableHead>Evidence</TableHead>
          <TableHead className="text-right">{simulated ? "Original" : "Points"}</TableHead>
          {simulated && <TableHead className="text-right">Simulated</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {criteria.map(({ id, label }) => {
          const modified = modifiedCriterionIds.includes(id);
          return (
            <TableRow
              key={id}
              className={cn("hover:bg-transparent", modified && "bg-brand-soft hover:bg-brand-soft")}
            >
              <TableHead
                scope="row"
                className={cn("h-auto py-2.5 whitespace-normal", modified && "shadow-[inset_2px_0_0_var(--brand)]")}
              >
                {label}
                {modified && (
                  <Badge variant="outline" className="mt-1 flex border-brand bg-card">
                    Modified
                  </Badge>
                )}
              </TableHead>
              <TableCell className="whitespace-normal text-muted-foreground">{evidence[id]}</TableCell>
              {assessments.map((assessment, index) => (
                <TableCell key={index} className="text-right">
                  {pointsFor(assessment, id)}
                </TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
      <TableFooter>
        <TableRow className="hover:bg-transparent">
          <TableHead scope="row" colSpan={2}>Total points</TableHead>
          {assessments.map((assessment, index) => (
            <TableCell key={index} className="text-right">{formatPoints(assessment)}</TableCell>
          ))}
        </TableRow>
        <TableRow className="hover:bg-transparent">
          <TableHead scope="row" colSpan={2}>Score</TableHead>
          {assessments.map((assessment, index) => (
            <TableCell key={index} className="text-right font-semibold">{formatScore(assessment.score)}</TableCell>
          ))}
        </TableRow>
      </TableFooter>
    </Table>
  );
}
