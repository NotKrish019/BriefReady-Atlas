import { expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

it("blocks a visitor after the limit, says how long to wait, then lets them back in", () => {
  let now = 0;
  const check = createRateLimiter({ limit: 2, windowMs: 60_000, maxVisitors: 10, now: () => now });
  expect([check("a"), check("a")]).toEqual([0, 0]);
  now = 20_000;
  expect(check("a")).toBe(40);
  expect(check("b")).toBe(0);
  now = 60_000;
  expect(check("a")).toBe(0);
});

it("never remembers more visitors than its maximum", () => {
  const check = createRateLimiter({ limit: 1, windowMs: 60_000, maxVisitors: 2, now: () => 0 });
  for (const visitor of ["a", "b", "c"]) check(visitor);
  expect(check("c")).toBeGreaterThan(0);
  expect(check("a")).toBe(0);
});
