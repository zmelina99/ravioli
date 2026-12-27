import { cn } from "cn";

/** For panel headers. Always takes up its space, so toggling it never moves the controls beside it. */
export function UpdatingLabel({ visible }: { visible: boolean }) {
  return (
    <span
      className={cn(
        // Trails the controls when they wrap below the title, leads them otherwise.
        "order-last text-xs text-muted-foreground @md/card-header:order-first",
        !visible && "invisible",
      )}
    >
      Updating…
    </span>
  );
}
