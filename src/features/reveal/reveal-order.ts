import type { Mismatch } from "@/shared/types";

/** The moment BriefReady exists for: the freelancer was sure, and the client says otherwise. */
export function isWrongSure({ outcome, certainty }: Mismatch): boolean {
  return outcome === "differs" && certainty === "sure";
}

const RANK: Record<Mismatch["outcome"], number> = { differs: 1, compare: 2, "still-open": 3, match: 4 };

/** Wrong Sure answers first, then other differences, and matches last. */
export function sortForReveal(mismatches: Mismatch[]): Mismatch[] {
  const rank = (item: Mismatch) => (isWrongSure(item) ? 0 : RANK[item.outcome]);
  return mismatches.toSorted((a, b) => rank(a) - rank(b));
}
