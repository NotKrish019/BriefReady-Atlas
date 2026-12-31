import "server-only";
import type { Decision, ReplyAnswer, ReplyResponse, ReviewPoint } from "@/shared/types";
import { readReply, type ReplyPoint } from "./ai/read";
import { replyWithoutAi } from "./fallback";
import { maskPrivateDetails } from "./privacy";
import { matchQuote } from "./quotes";
import { reviewPoints } from "./review";
import { withFallback } from "./with-fallback";

/** Everything /api/reply does. The freelancer's own answers are never asked for. */
export function analyseReply(message: string, reply: string, decisions: Decision[]): Promise<ReplyResponse> {
  return withFallback(async () => {
    const maskedReply = maskPrivateDetails(reply);
    const read = await readReply(maskPrivateDetails(message), maskedReply, decisions);
    const points = await reviewPoints(read, maskedReply, reply, "reply", decisions);
    const optionFor = (point: ReviewPoint) => findOption(point, read, maskedReply, reply);
    return { mode: "ai", answers: collectAnswers(points, optionFor), points };
  }, () => replyWithoutAi(reply, decisions));
}

/** Only Confirmed points count as answers, so a vague reply leaves the decision open. */
function collectAnswers(points: ReviewPoint[], optionFor: (point: ReviewPoint) => string | null): ReplyAnswer[] {
  const answers = new Map<string, ReplyAnswer>();
  for (const point of points) {
    if (point.status !== "confirmed" || !point.decisionId) continue;
    const { decisionId, statement, quote } = point;
    const optionId = optionFor(point);
    const earlier = answers.get(decisionId);
    if (!earlier) answers.set(decisionId, { decisionId, optionId, statement, quote });
    // Two different choices for one decision: choose neither, and let the freelancer judge.
    else if (earlier.optionId !== optionId) earlier.optionId = null;
  }
  return [...answers.values()];
}

/** The option call 1 chose for this same quote, or null if it chose two different ones. */
function findOption(point: ReviewPoint, read: ReplyPoint[], maskedReply: string, reply: string): string | null {
  if (point.status === "missing") return null;
  const options = read
    .filter(({ decisionId, quoteText }) => decisionId === point.decisionId
      && matchQuote(quoteText, maskedReply, reply, "reply")?.start === point.quote.start)
    .map(({ optionId }) => optionId);
  return new Set(options).size === 1 ? options[0] : null;
}
