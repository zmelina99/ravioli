import type { ReactNode } from "react";
import { cn } from "cn";

type CriterionFieldProps = {
  label: string;
  /** Previous values, present only when the criterion was modified. */
  previous: string[];
  /** Control aligned to the right of the title. */
  action: ReactNode;
  /** Additional controls shown below the title. */
  children?: ReactNode;
};

export function CriterionField({ label, previous, action, children }: CriterionFieldProps) {
  const modified = previous.length > 0;

  return (
    // The transparent border and negative margin keep modified and unmodified rows aligned.
    <fieldset
      className={cn(
        "-mx-3.5 border-l-2 border-l-transparent px-3 py-4",
        modified && "border-l-brand bg-brand-soft",
      )}
    >
      <legend className="sr-only">{label}</legend>
      <div className="@container flex items-center justify-between gap-2">
        <div className="relative flex min-w-0 items-baseline gap-x-2">
          <p aria-hidden="true" className="text-sm font-semibold">
            {label}
          </p>
          {modified && (
            // Beside the title when there is room, otherwise just below it, without adding height.
            <p className="absolute top-full left-0 text-[13px] leading-[14px] whitespace-nowrap text-muted-foreground @min-[26rem]:static">
              was {previous.join(", ")}
            </p>
          )}
        </div>
        {/* Cancels the trigger padding so its text lines up with the panel edge. */}
        <div className="-mr-1.5 shrink-0">{action}</div>
      </div>
      {children && <div className="mt-2">{children}</div>}
    </fieldset>
  );
}
