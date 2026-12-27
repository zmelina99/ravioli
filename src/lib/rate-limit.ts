const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_CLIENT = 20;
const MAX_TOTAL = 100;

type Limits = { windowMs: number; maxPerClient: number; maxTotal: number };

/** Fixed-window counter. Returns the milliseconds to wait, or null when the request is allowed. */
export function createRateLimiter({ windowMs, maxPerClient, maxTotal }: Limits) {
  // Only allowed requests are recorded, so `maxTotal` also bounds the size of this map.
  const counts = new Map<string, number>();
  let total = 0;
  let windowEnd = 0;

  return (client: string, now: number): number | null => {
    if (now >= windowEnd) {
      counts.clear();
      total = 0;
      windowEnd = now + windowMs;
    }

    const count = counts.get(client) ?? 0;
    if (count >= maxPerClient || total >= maxTotal) return windowEnd - now;

    counts.set(client, count + 1);
    total += 1;
    return null;
  };
}

// Counts live in this server instance only; see DECISIONS.md, section 11.
const limitAiRequest = createRateLimiter({
  windowMs: WINDOW_MS,
  maxPerClient: MAX_PER_CLIENT,
  maxTotal: MAX_TOTAL,
});

/** Counts one paid AI request. Returns the milliseconds to wait, or null when it is allowed. */
export function checkAiRateLimit(request: Request): number | null {
  // Vercel overwrites this header, so clients cannot choose their own address.
  const client = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return limitAiRequest(client, Date.now());
}
