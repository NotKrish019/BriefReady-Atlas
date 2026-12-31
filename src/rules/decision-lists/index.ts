import type { Decision, ProjectType } from "@/shared/types";
import { logo } from "./logo";
import { mobileApp } from "./mobile-app";
import { other } from "./other";
import { website } from "./website";

/**
 * Hand-written lists. "other" is a general pool covering all six categories: the
 * AI picks ids from it, so it chooses what to ask about but never writes a decision.
 * Ids must be unique across every list.
 */
export const DECISION_LISTS: Record<ProjectType, Decision[]> = {
  website,
  "mobile-app": mobileApp,
  logo,
  other,
};

/** Look up decisions by id. Unknown ids are dropped. */
export function findDecisions(ids: string[]): Decision[] {
  const all = Object.values(DECISION_LISTS).flat();
  return ids.flatMap((id) => all.find((decision) => decision.id === id) ?? []);
}
