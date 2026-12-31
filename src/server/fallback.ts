import "server-only";
import { notBuilt } from "@/shared/not-built";
import type { AnalyseResponse } from "@/shared/types";

/**
 * Review for when an AI call fails. Uses detectProjectType, then labelPoints with
 * no points or checks. Returns mode "rules-only", and never a Confirmed point.
 */
export function analyseWithoutAi(_message: string): AnalyseResponse {
  return notBuilt("Anika", "analyseWithoutAi");
}
