import "server-only";

interface Options {
  limit: number;
  windowMs: number;
  /** Stops the list growing for ever. The oldest visitor is forgotten first. */
  maxVisitors: number;
  now?: () => number;
}

/** Returns a check that gives 0 when allowed, or the seconds to wait when not. */
export function createRateLimiter({ limit, windowMs, maxVisitors, now = Date.now }: Options) {
  const visitors = new Map<string, { count: number; startedAt: number }>();
  return (visitor: string): number => {
    const time = now();
    const entry = visitors.get(visitor);
    if (entry && time - entry.startedAt < windowMs) {
      if (entry.count >= limit) return Math.ceil((entry.startedAt + windowMs - time) / 1000);
      entry.count += 1;
      return 0;
    }
    visitors.delete(visitor);
    if (visitors.size >= maxVisitors) visitors.delete(visitors.keys().next().value!);
    visitors.set(visitor, { count: 1, startedAt: time });
    return 0;
  };
}

/**
 * Only a partial limit on Vercel: each copy of the server counts on its own, and
 * the count is lost when that copy stops. Vercel's firewall is the real protection.
 */
export const checkVisitor = createRateLimiter({ limit: 20, windowMs: 60 * 60 * 1000, maxVisitors: 5000 });
