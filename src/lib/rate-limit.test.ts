import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

describe("createRateLimiter", () => {
  const limits = { windowMs: 1000, maxPerClient: 2, maxTotal: 3 };

  it("blocks a client over its limit without affecting others", () => {
    const limit = createRateLimiter(limits);
    expect([limit("a", 0), limit("a", 100)]).toEqual([null, null]);
    expect(limit("a", 400)).toBe(600);
    expect(limit("b", 400)).toBeNull();
  });

  it("blocks every client once the total is reached", () => {
    const limit = createRateLimiter(limits);
    for (const client of ["a", "b", "c"]) expect(limit(client, 0)).toBeNull();
    expect(limit("d", 0)).toBe(1000);
  });

  it("allows requests again in the next window", () => {
    const limit = createRateLimiter(limits);
    for (const client of ["a", "a", "b"]) limit(client, 0);
    expect(limit("a", 999)).toBe(1);
    expect(limit("a", 1000)).toBeNull();
  });
});
