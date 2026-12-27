import type { ReactNode } from "react";

type SimulatorTemplateProps = {
  header: ReactNode;
  heading: ReactNode;
  criteria: ReactNode;
  distribution: ReactNode;
  candidates: ReactNode;
};

/** Page layout only: 40/60 columns on desktop, stacked on smaller screens. */
export function SimulatorTemplate({ header, heading, criteria, distribution, candidates }: SimulatorTemplateProps) {
  return (
    <>
      {header}
      <main className="flex flex-col gap-6 px-12 py-6">
        {heading}
        <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
          {criteria}
          {distribution}
        </div>
        {candidates}
      </main>
    </>
  );
}
