import { Sparkles } from "lucide-react";
import { Button } from "@/components/atoms/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/atoms/dialog";
import { Shimmer } from "@/components/atoms/shimmer";
import { BriefingEditor } from "@/components/molecules/briefing-editor";
import { Notice } from "@/components/molecules/notice";
import type { useBriefing } from "@/hooks/use-briefing";

const PLACEHOLDER_LINES = ["w-1/4", "w-full", "w-full", "w-2/3", "w-full", "w-1/2"];

type BriefingDialogProps = {
  briefing: ReturnType<typeof useBriefing>;
  /** True while there are no up-to-date simulation results. */
  disabled: boolean;
};

export function BriefingDialog({ briefing, disabled }: BriefingDialogProps) {
  const { state, open, changeOpen, generate, edit } = briefing;

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="self-start" disabled={disabled}>
          <Sparkles aria-hidden="true" />
          Generate briefing
        </Button>
      </DialogTrigger>
      <DialogContent>
        <div className="flex flex-col gap-1 pr-10">
          <DialogTitle>Hiring manager briefing</DialogTitle>
          <DialogDescription>Review and edit the draft before sharing it. Nothing is sent from here.</DialogDescription>
        </div>
        {state?.status === "loading" && (
          <Shimmer active className="flex min-h-64 flex-col gap-3 rounded-md border p-4">
            <span role="status" className="sr-only">
              Writing briefing…
            </span>
            {PLACEHOLDER_LINES.map((width, index) => (
              <span key={index} className={`h-3 rounded-sm bg-muted-foreground/20 ${width}`} />
            ))}
          </Shimmer>
        )}
        {state?.status === "error" && (
          <Notice tone="error">
            {state.message} Your simulation is not affected.{" "}
            <Button variant="link" className="h-auto p-0 text-destructive underline" onClick={generate}>
              Try again
            </Button>
          </Notice>
        )}
        {state?.status === "done" && <BriefingEditor text={state.text} onChange={edit} />}
      </DialogContent>
    </Dialog>
  );
}
