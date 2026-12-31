import "server-only";
import type { AnalyseResponse } from "@/shared/types";
import { readMessage } from "./ai/read";
import { analyseWithoutAi } from "./fallback";
import { maskPrivateDetails } from "./privacy";
import { reviewPoints } from "./review";
import { withFallback } from "./with-fallback";

/** Everything /api/analyse does: mask, read, match, check, label. */
export function analyseMessage(message: string): Promise<AnalyseResponse> {
  return withFallback(async () => {
    const masked = maskPrivateDetails(message);
    const { projectType, decisions, points } = await readMessage(masked);
    return { mode: "ai", projectType, decisions, points: await reviewPoints(points, masked, message, "request", decisions) };
  }, () => analyseWithoutAi(message));
}
