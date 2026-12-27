/** A small ravioli: a crimped pasta square with a filled centre. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="4" className="fill-brand-soft stroke-brand" strokeWidth="2" strokeDasharray="3 1.6" />
      <rect x="7.5" y="7.5" width="9" height="9" rx="3" className="fill-brand" />
    </svg>
  );
}
