import { cn } from "cn";

type StatusLabelProps = {
  updating: boolean;
  /** True when the results shown belong to earlier criteria because the last update failed. */
  outdated: boolean;
};

/** For panel headers. Always takes up its space, so toggling it never moves the controls beside it. */
export function StatusLabel({ updating, outdated }: StatusLabelProps) {
  return (
    <span
      className={cn(
        // Trails the controls when they wrap below the title, leads them otherwise.
        "order-last text-xs text-muted-foreground @md/card-header:order-first",
        !updating && !outdated && "invisible",
      )}
    >
      {outdated ? "Outdated" : "Updating…"}
    </span>
  );
}
