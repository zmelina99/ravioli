import type { ReactNode } from "react";
import { CircleAlert, Info } from "lucide-react";
import { cn } from "cn";

type NoticeProps = {
  tone: "info" | "error";
  children: ReactNode;
};

export function Notice({ tone, children }: NoticeProps) {
  const Icon = tone === "error" ? CircleAlert : Info;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-md border p-3 text-sm",
        tone === "error" ? "border-destructive/30 text-destructive" : "bg-muted",
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
