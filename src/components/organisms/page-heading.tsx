import { RotateCcw } from "lucide-react";
import { Button } from "@/components/atoms/button";
import type { InitialData } from "@/lib/api-client";

type PageHeadingProps = {
  job: InitialData["job"];
  totalApplications: number;
  canReset: boolean;
  onReset: () => void;
};

export function PageHeading({ job, totalApplications, canReset, onReset }: PageHeadingProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Screening simulator</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {job.title} · {job.location} · {totalApplications} applications
        </p>
      </div>
      <Button variant="outline" className="bg-card" disabled={!canReset} onClick={onReset}>
        <RotateCcw aria-hidden="true" /> Reset simulation
      </Button>
    </div>
  );
}
