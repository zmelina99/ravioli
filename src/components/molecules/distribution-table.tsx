import { CLASSIFICATION_LABELS, formatDifference } from "@/lib/labels";
import { CLASSIFICATIONS } from "@/lib/scoring";
import type { Distribution } from "@/lib/simulation";

type DistributionTableProps = {
  original: Distribution;
  simulated: Distribution | null;
  difference: Distribution | null;
  rowHeight: number;
};

/** Counts laid out row by row next to the chart. */
export function DistributionTable({ original, simulated, difference, rowHeight }: DistributionTableProps) {
  return (
    <table className="w-full text-right text-sm tabular-nums sm:w-auto">
      <caption className="sr-only">Applications per JobFit classification</caption>
      <thead className="text-xs text-muted-foreground">
        <tr className="h-6">
          <th scope="col" className="text-left font-normal sm:sr-only">Fit</th>
          <th scope="col" className="w-16 font-normal">Original</th>
          <th scope="col" className="w-20 font-normal">Simulated</th>
          <th scope="col" className="w-16 font-normal">Change</th>
        </tr>
      </thead>
      <tbody>
        {CLASSIFICATIONS.map((classification) => (
          <tr key={classification} style={{ height: rowHeight }} className="border-t">
            <th scope="row" className="text-left font-normal sm:sr-only">
              {CLASSIFICATION_LABELS[classification]}
            </th>
            <td className="text-muted-foreground">{original[classification]}</td>
            <td className="font-semibold text-simulated">{simulated?.[classification] ?? "—"}</td>
            <td className="font-medium">{difference ? formatDifference(difference[classification]) : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
