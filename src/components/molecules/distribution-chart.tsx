import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CLASSIFICATION_LABELS } from "@/lib/labels";
import { CLASSIFICATIONS } from "@/lib/scoring";
import type { Distribution } from "@/lib/simulation";

type DistributionChartProps = {
  original: Distribution;
  simulated: Distribution | null;
  rowHeight: number;
};

/** Horizontal grouped bars. The adjacent table carries the same numbers as text. */
export function DistributionChart({ original, simulated, rowHeight }: DistributionChartProps) {
  const data = CLASSIFICATIONS.map((classification) => ({
    name: CLASSIFICATION_LABELS[classification],
    original: original[classification],
    simulated: simulated?.[classification],
  }));

  return (
    <div aria-hidden="true" style={{ height: rowHeight * CLASSIFICATIONS.length }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 8, bottom: 0, left: 0 }}
          barGap={2}
          accessibilityLayer={false}
        >
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="name"
            width={82}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          />
          <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ fontSize: 12, borderColor: "var(--border)" }} />
          <Bar dataKey="original" name="Original" fill="var(--original)" barSize={11} radius={[0, 4, 4, 0]} isAnimationActive={false} />
          {simulated && (
            <Bar dataKey="simulated" name="Simulated" fill="var(--simulated)" barSize={11} radius={[0, 4, 4, 0]} isAnimationActive={false} />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
