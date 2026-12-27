import type { Importance } from "./schemas";
import type { Classification } from "./scoring";

export const CLASSIFICATION_LABELS: Record<Classification, string> = {
  great_fit: "Great Fit",
  good_fit: "Good Fit",
  medium_fit: "Medium Fit",
  no_fit: "No Fit",
  uncertain: "Uncertain",
};

export const IMPORTANCE_LABELS: Record<Importance, string> = {
  must_have: "Must-have",
  normal: "Normal",
  nice_to_have: "Nice-to-have",
};

export function formatYears(years: number): string {
  return `${years} ${years === 1 ? "year" : "years"}`;
}

/** Percentage with at most one decimal, e.g. 81.8%. */
export function formatScore(score: number): string {
  return `${Number(score.toFixed(1))}%`;
}

/** Signed count with a true minus sign, e.g. +7 or −16. */
export function formatDifference(value: number): string {
  if (value === 0) return "0";
  return value > 0 ? `+${value}` : `−${Math.abs(value)}`;
}
