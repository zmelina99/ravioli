import type { ReactNode } from "react";
import { cn } from "cn";

type ShimmerProps = {
  active: boolean;
  /** Dims the content without the highlight: it is old and nothing newer is on its way. */
  outdated?: boolean;
  className?: string;
  children: ReactNode;
};

/** Dims its content and sweeps a soft highlight through it while newer data is loading. */
export function Shimmer({ active, outdated = false, className, children }: ShimmerProps) {
  return (
    <div aria-busy={active} className={cn(active && "shimmer", outdated && "opacity-55", className)}>
      {children}
    </div>
  );
}
