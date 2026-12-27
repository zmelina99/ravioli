import type { Simulation } from "@/lib/api-client";

/** How many candidates changed classification, and in which direction. */
export function MovementSummary({ changedCount, movement }: Pick<Simulation, "changedCount" | "movement">) {
  return (
    <p className="font-medium">
      {changedCount} {changedCount === 1 ? "candidate" : "candidates"} affected
      {" · "}
      <span className="whitespace-nowrap text-emerald-700">
        <span aria-hidden="true">↑ </span>
        {movement.up} moved up
      </span>
      {" · "}
      <span className="whitespace-nowrap text-rose-700">
        <span aria-hidden="true">↓ </span>
        {movement.down} moved down
      </span>
      {movement.uncertain > 0 && (
        <>
          {" · "}
          <span className="whitespace-nowrap text-muted-foreground">
            {movement.uncertain} to or from Uncertain
          </span>
        </>
      )}
    </p>
  );
}
