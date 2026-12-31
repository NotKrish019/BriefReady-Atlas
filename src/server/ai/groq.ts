import "server-only";
import { AI_TIMEOUT_MS, AiUnavailableError, type JsonCall } from "./errors";

const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

/** Stops one answer using up the 8,000 tokens a minute that each model allows. */
const MAX_ANSWER_TOKENS = 4000;

/** Above this length, a model that thinks for long runs out of room before it answers. */
const LONG_INPUT = 2500;

/** A visitor can wait this long when Groq's limit for the minute is full. A used-up day means a far longer wait. */
const LONGEST_WAIT_SECONDS = 8;

const MODELS = {
  read: () => process.env.GROQ_READ_MODEL || "openai/gpt-oss-120b",
  check: () => process.env.GROQ_CHECK_MODEL || "openai/gpt-oss-20b",
};

/** Each call can have its own key. With only one key, both calls use it. */
const KEYS = {
  read: () => process.env.GROQ_API_KEY,
  check: () => process.env.GROQ_CHECK_API_KEY || process.env.GROQ_API_KEY,
};

/**
 * The only place that talks to Groq. Check every quote in one call, because
 * daily request limits are low. Strict mode needs every schema field in
 * `required` and `additionalProperties: false`. The caller validates the result.
 */
export async function askGroq({ step, instructions, input, schema }: JsonCall): Promise<unknown> {
  const apiKey = KEYS[step]();
  if (!apiKey) throw new AiUnavailableError("GROQ_API_KEY is not set");

  try {
    const signal = AbortSignal.timeout(AI_TIMEOUT_MS); // One limit for both tries.
    const send = (effort: "medium" | "low") => fetch(ENDPOINT, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODELS[step](),
        temperature: 0,
        reasoning_effort: effort,
        max_completion_tokens: MAX_ANSWER_TOKENS,
        messages: [
          { role: "system", content: instructions },
          { role: "user", content: input },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "result", strict: true, schema },
        },
      }),
      signal,
    });
    let response = await send(input.length > LONG_INPUT ? "low" : "medium");
    // Groq answers 400 when the model writes no valid JSON, for example after thinking for too long.
    if (response.status === 400) response = await send("low");
    const wait = Number(response.headers.get("retry-after"));
    if (response.status === 429 && wait > 0 && wait <= LONGEST_WAIT_SECONDS) {
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      response = await send("low");
    }
    if (!response.ok) throw new AiUnavailableError(`status ${response.status}`);
    const body = await response.json();
    return JSON.parse(body.choices[0].message.content);
  } catch (error) {
    if (error instanceof AiUnavailableError) throw error;
    throw new AiUnavailableError(error instanceof Error ? error.name : "unknown error");
  }
}
