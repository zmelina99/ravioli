"use client";

import { Button } from "@/components/atoms/button";
import { Spinner } from "@/components/atoms/spinner";
import { Notice } from "@/components/molecules/notice";
import { CandidatesPanel } from "@/components/organisms/candidates-panel";
import { CriteriaPanel } from "@/components/organisms/criteria-panel";
import { DistributionPanel } from "@/components/organisms/distribution-panel";
import { PageHeading } from "@/components/organisms/page-heading";
import { SiteHeader } from "@/components/organisms/site-header";
import { SimulatorTemplate } from "@/components/templates/simulator-template";
import { useBriefing } from "@/hooks/use-briefing";
import { useCriteria } from "@/hooks/use-criteria";
import { useInitialData } from "@/hooks/use-initial-data";
import { useSimulation } from "@/hooks/use-simulation";
import type { InitialData } from "@/lib/api-client";

function Simulator({ data }: { data: InitialData }) {
  const criteria = useCriteria(data.criteria);
  const modified = criteria.modifiedCount > 0 ? criteria.proposed : null;
  const { simulation, updating, error, outdated, retry } = useSimulation(modified);
  const briefing = useBriefing(modified);
  const canReset = criteria.modifiedCount > 0 || criteria.interpreting || criteria.feedback !== null;

  return (
    <SimulatorTemplate
      header={<SiteHeader />}
      heading={
        <PageHeading
          job={data.job}
          totalApplications={data.totalApplications}
          canReset={canReset}
          onReset={criteria.reset}
        />
      }
      criteria={<CriteriaPanel original={data.criteria} criteria={criteria} />}
      distribution={
        <DistributionPanel
          baseline={data.distribution}
          totalApplications={data.totalApplications}
          simulation={simulation}
          updating={updating}
          error={error}
          outdated={outdated}
          briefing={briefing}
          onRetry={retry}
        />
      }
      // Remounting on reset restores the filter and page.
      candidates={
        <CandidatesPanel
          key={criteria.resetCount}
          criteria={data.criteria}
          candidates={data.candidates}
          simulation={simulation}
          updating={updating}
          outdated={outdated}
        />
      }
    />
  );
}

export default function Page() {
  const { data, error, retry } = useInitialData();
  if (data) return <Simulator data={data} />;

  return (
    <>
      <SiteHeader />
      <main className="px-4 md:px-12 py-10">
        {error ? (
          <Notice tone="error">
            {error}{" "}
            <Button variant="link" className="h-auto p-0 text-destructive underline" onClick={retry}>
              Try again
            </Button>
          </Notice>
        ) : (
          <Spinner label="Loading screening data…" />
        )}
      </main>
    </>
  );
}
