import type { Decision, ProjectType } from "@/shared/types";

/** Hand-written lists. "other" stays empty: AI picks from the six categories. */
export const DECISION_LISTS: Record<ProjectType, Decision[]> = {
  website: [],
  "mobile-app": [],
  logo: [],
  other: [],
};
