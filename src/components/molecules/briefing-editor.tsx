import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Textarea } from "@/components/atoms/textarea";

type BriefingEditorProps = {
  text: string;
  onChange: (text: string) => void;
};

export function BriefingEditor({ text, onChange }: BriefingEditorProps) {
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const copied = copy === "copied";

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <>
      <Textarea
        aria-label="Briefing"
        rows={12}
        value={text}
        onChange={(event) => {
          onChange(event.target.value);
          setCopy("idle");
        }}
        className="resize-y leading-relaxed"
      />
      <div className="flex flex-wrap items-center justify-end gap-3">
        <span role="status" className="text-sm text-muted-foreground">
          {copied && <span className="sr-only">Briefing copied to clipboard.</span>}
          {copy === "failed" && "Copying is blocked. Select the text and copy it manually."}
        </span>
        <Button onClick={copyText} disabled={!text.trim()}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? "Copied" : "Copy to clipboard"}
        </Button>
      </div>
    </>
  );
}
