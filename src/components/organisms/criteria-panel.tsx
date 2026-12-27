import { Badge } from "@/components/atoms/badge";
import { CriterionControl } from "@/components/molecules/criterion-control";
import { InstructionForm } from "@/components/molecules/instruction-form";
import { Notice } from "@/components/molecules/notice";
import { Panel } from "@/components/molecules/panel";
import type { useCriteria } from "@/hooks/use-criteria";
import type { Criterion } from "@/lib/schemas";

type CriteriaPanelProps = {
  original: Criterion[];
  criteria: ReturnType<typeof useCriteria>;
};

export function CriteriaPanel({ original, criteria }: CriteriaPanelProps) {
  const { proposed, modifiedCount, interpreting, feedback, resetCount, update, interpret } = criteria;

  return (
    <Panel
      title="Screening criteria"
      action={
        <Badge variant="outline" className={modifiedCount > 0 ? "border-brand bg-brand-soft" : ""}>
          {modifiedCount} modified
        </Badge>
      }
    >
      {/* Remounting on reset clears the typed instruction. */}
      <InstructionForm key={resetCount} pending={interpreting} onSubmit={interpret} />
      {feedback && <Notice tone={feedback.tone}>{feedback.message}</Notice>}
      <div className="divide-y">
        {proposed.map((criterion, index) => (
          <CriterionControl
            key={criterion.id}
            criterion={criterion}
            original={original[index]}
            onChange={update}
          />
        ))}
      </div>
    </Panel>
  );
}
