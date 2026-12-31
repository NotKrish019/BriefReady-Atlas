import "server-only";
import { MAX_MESSAGE_LENGTH } from "@/shared/limits";
import type { ApiError } from "@/shared/types";
import { checkVisitor } from "./rate-limit";

/** Room for two full messages, even if every character is written as \\uXXXX. */
const MAX_BODY_LENGTH = 100_000;

/** A problem with the request itself. The message is shown to the user. */
export class RequestError extends Error {
  constructor(readonly status: number, message: string, readonly retryAfter?: number) {
    super(message);
  }
}

/** Shared by both routes: limit, read, run, and turn any problem into a safe answer. */
export async function handlePost<T>(request: Request, run: (body: Record<string, unknown>) => Promise<T>): Promise<Response> {
  try {
    limitVisitor(request);
    return Response.json(await run(await readBody(request)));
  } catch (error) {
    if (error instanceof RequestError) {
      const headers = error.retryAfter ? { "Retry-After": String(error.retryAfter) } : undefined;
      return Response.json({ error: error.message } satisfies ApiError, { status: error.status, headers });
    }
    // The name only, because an error's message could repeat the client's text.
    console.error("Request failed:", error instanceof Error ? error.name : "unknown error");
    return Response.json({ error: "Something went wrong on our side. Please try again." } satisfies ApiError, { status: 500 });
  }
}

function limitVisitor(request: Request) {
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const wait = checkVisitor(visitor);
  if (wait > 0) throw new RequestError(429, "You have sent a lot of messages. Please try again later.", wait);
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const tooLarge = new RequestError(413, "That message is too long.");
  if (Number(request.headers.get("content-length")) > MAX_BODY_LENGTH) throw tooLarge;
  const text = await request.text();
  if (text.length > MAX_BODY_LENGTH) throw tooLarge;
  try {
    const body: unknown = JSON.parse(text);
    if (typeof body === "object" && body !== null && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    // Falls through. The parse error is not logged, because it can repeat the text.
  }
  throw new RequestError(400, "The request could not be read.");
}

/** Client text is never trimmed, because quote positions must fit what the browser has. */
export function readClientText(value: unknown, name: "message" | "reply"): string {
  if (typeof value !== "string" || value.trim() === "") throw new RequestError(400, `Please paste the client's ${name}.`);
  if (value.length > MAX_MESSAGE_LENGTH) {
    throw new RequestError(413, `The ${name} is too long. The limit is ${MAX_MESSAGE_LENGTH} characters.`);
  }
  return value;
}
