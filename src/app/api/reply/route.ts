import { findDecisions } from "@/rules/decision-lists";
import { handlePost, readClientText, RequestError } from "@/server/http";
import { analyseReply } from "@/server/reply";

/** Two AI calls of up to 20 seconds each, with room to spare. */
export const maxDuration = 60;

const MAX_DECISIONS = 20;

// Owner: Anika. Request and response types are in src/shared/types.ts.
export async function POST(request: Request) {
  return handlePost(request, async (body) => {
    const message = readClientText(body.message, "message");
    const reply = readClientText(body.reply, "reply");
    return analyseReply(message, reply, readDecisions(body.decisionIds));
  });
}

/** The browser sends ids only. Every word in the AI prompt comes from our own lists. */
function readDecisions(ids: unknown) {
  const valid = Array.isArray(ids) && ids.length <= MAX_DECISIONS && ids.every((id) => typeof id === "string");
  const decisions = valid ? findDecisions([...new Set(ids)]) : [];
  if (decisions.length === 0) throw new RequestError(400, "The list of decisions is not valid.");
  return decisions;
}
