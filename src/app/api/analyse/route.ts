import { analyseMessage } from "@/server/analyse";
import { handlePost, readClientText } from "@/server/http";

/** Two AI calls of up to 20 seconds each, with room to spare. */
export const maxDuration = 60;

// Owner: Anika. Request and response types are in src/shared/types.ts.
export async function POST(request: Request) {
  return handlePost(request, (body) => analyseMessage(readClientText(body.message, "message")));
}
