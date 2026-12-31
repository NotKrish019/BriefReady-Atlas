import "server-only";
import { notBuilt } from "@/shared/not-built";
import type { AnalyseResponse } from "@/shared/types";

/** Rule-based review for when either AI is unavailable. Returns mode "rules-only". */
export function analyseWithoutAi(_message: string): AnalyseResponse {
  return notBuilt("Anika", "analyseWithoutAi");
}
