import type { ReactNode } from "react";
import { cn } from "cn";

type CriterionFieldProps = {
  label: string;
  /** Previous values, present only when the criterion was modified. */
  previous: string[];
  children: ReactNode;
};

export function CriterionField({ label, previous, children }: CriterionFieldProps) {
  const modified = previous.length > 0;

  return (
    <fieldset
      className={cn(
        "rounded-md border border-l-2 p-3",
        modified && "border-l-brand bg-brand-soft",
      )}
    >
      <legend className="sr-only">{label}</legend>
      <p aria-hidden="true" className="mb-2 text-sm font-medium">
        {label}
      </p>
      <div className="flex flex-col gap-3">{children}</div>
      {modified && (
        <p className="mt-2 text-xs text-muted-foreground">
          Modified · was {previous.join(", ")}
        </p>
      )}
    </fieldset>
  );
}
