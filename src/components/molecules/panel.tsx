import { useId, type ReactNode } from "react";
import { Card, CardContent, CardHeader } from "@/components/atoms/card";

type PanelProps = {
  title: string;
  action?: ReactNode;
  children: ReactNode;
};

/** A titled card; the shared frame of every section on the page. */
export function Panel({ title, action, children }: PanelProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <Card className="h-full">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <h2 id={titleId} className="text-base font-semibold">
            {title}
          </h2>
          {action}
        </CardHeader>
        <CardContent className="flex flex-col gap-4">{children}</CardContent>
      </Card>
    </section>
  );
}
