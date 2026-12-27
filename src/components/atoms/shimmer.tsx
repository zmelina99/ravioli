import type { ReactNode } from "react";
import { cn } from "cn";

type ShimmerProps = {
  active: boolean;
  className?: string;
  children: ReactNode;
};

/** Dims its content and sweeps a soft highlight through it while newer data is loading. */
export function Shimmer({ active, className, children }: ShimmerProps) {
  return (
    <div aria-busy={active} className={cn(active && "shimmer", className)}>
      {children}
    </div>
  );
}
