import { Slider } from "@/components/atoms/slider";
import { CriterionField } from "@/components/molecules/criterion-field";
import { SelectField } from "@/components/molecules/select-field";
import { formatYears, IMPORTANCE_LABELS } from "@/lib/labels";
import { CEFR_LEVELS, type Criterion, type Importance } from "@/lib/schemas";

const SLIDER_MAX_YEARS = 20;

const IMPORTANCE_OPTIONS = Object.entries(IMPORTANCE_LABELS).map(([value, label]) => ({
  value: value as Importance,
  label,
}));

const LEVEL_OPTIONS = CEFR_LEVELS.map((level) => ({ value: level, label: level }));

type CriterionControlProps = {
  criterion: Criterion;
  original: Criterion;
  onChange: (criterion: Criterion) => void;
};

function describePrevious(criterion: Criterion, original: Criterion): string[] {
  const previous: string[] = [];
  if (criterion.value !== original.value) {
    previous.push(original.id === "retail_experience" ? formatYears(original.value) : String(original.value));
  }
  if (criterion.importance !== original.importance) {
    previous.push(IMPORTANCE_LABELS[original.importance]);
  }
  return previous;
}

/** One criterion: its threshold control (when it has one) and its importance. */
export function CriterionControl({ criterion, original, onChange }: CriterionControlProps) {
  return (
    <CriterionField label={criterion.label} previous={describePrevious(criterion, original)}>
      {criterion.id === "retail_experience" && (
        <div className="flex items-center gap-3">
          <Slider
            aria-label={criterion.label}
            aria-valuetext={formatYears(criterion.value)}
            value={[criterion.value]}
            max={Math.max(SLIDER_MAX_YEARS, criterion.value)}
            step={1}
            onValueChange={([value]) => onChange({ ...criterion, value })}
          />
          <output className="w-16 shrink-0 text-right text-sm tabular-nums">
            {formatYears(criterion.value)}
          </output>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {criterion.id === "german_proficiency" && (
          <SelectField
            label="Minimum level"
            value={criterion.value}
            options={LEVEL_OPTIONS}
            onChange={(value) => onChange({ ...criterion, value })}
          />
        )}
        <SelectField
          label="Importance"
          value={criterion.importance}
          options={IMPORTANCE_OPTIONS}
          onChange={(importance) => onChange({ ...criterion, importance })}
        />
      </div>
    </CriterionField>
  );
}
