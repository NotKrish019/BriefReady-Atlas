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

/** Splits a comma-separated list of keys, trimming spaces and dropping blanks/duplicates. */
function parseKeys(raw: string | undefined): string[] {
  if (!raw) return [];
  return [...new Set(raw.split(",").map((key) => key.trim()).filter(Boolean))];
}

/**
 * Each call can use a single key or a comma-separated round-robin pool:
 *   read:  GROQ_API_KEYS -> GROQ_API_KEY
 *   check: GROQ_CHECK_API_KEYS -> GROQ_CHECK_API_KEY -> read pool
 */
const KEYS = {
  read: () => {
    const pool = parseKeys(process.env.GROQ_API_KEYS);
    return pool.length > 0 ? pool : parseKeys(process.env.GROQ_API_KEY);
  },
  check: () => {
    const pool = parseKeys(process.env.GROQ_CHECK_API_KEYS);
    if (pool.length > 0) return pool;
    const single = parseKeys(process.env.GROQ_CHECK_API_KEY);
    return single.length > 0 ? single : KEYS.read();
  },
};

const NEXT_INDEX: Record<JsonCall["step"], number> = { read: 0, check: 0 };

/**
 * The only place that talks to Groq. Check every quote in one call, because
 * daily request limits are low. Rotates through configured keys round-robin
 * and moves to the next key immediately if one returns 429. Strict mode needs
 * every schema field in `required` and `additionalProperties: false`.
 */
export async function askGroq({ step, instructions, input, schema }: JsonCall): Promise<unknown> {
  const pool = KEYS[step]();
  if (pool.length === 0) throw new AiUnavailableError("GROQ_API_KEY is not set");

  const start = NEXT_INDEX[step] % pool.length;
  NEXT_INDEX[step] = (start + 1) % pool.length;
  const ordered = Array.from({ length: pool.length }, (_, offset) => pool[(start + offset) % pool.length]);

  try {
    const signal = AbortSignal.timeout(AI_TIMEOUT_MS); // One limit across all tries.
    const send = (apiKey: string, effort: "medium" | "low") => fetch(ENDPOINT, {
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

    let lastStatus = 500;
    for (let i = 0; i < ordered.length; i++) {
      const apiKey = ordered[i];
      let response = await send(apiKey, input.length > LONG_INPUT ? "low" : "medium");
      // Groq answers 400 when the model writes no valid JSON, for example after thinking for too long.
      if (response.status === 400) response = await send(apiKey, "low");
      if (response.status === 429) {
        lastStatus = 429;
        // Try the next key in the pool right away before giving up or waiting.
        if (i < ordered.length - 1) continue;
        const wait = Number(response.headers.get("retry-after"));
        if (wait > 0 && wait <= LONGEST_WAIT_SECONDS) {
          await new Promise((resolve) => setTimeout(resolve, wait * 1000));
          response = await send(apiKey, "low");
        }
      }
      if (response.ok) {
        const body = await response.json();
        return JSON.parse(body.choices[0].message.content);
      }
      lastStatus = response.status;
      // Rotate past a bad/revoked key when other keys remain.
      if ((response.status === 401 || response.status === 403) && i < ordered.length - 1) continue;
      throw new AiUnavailableError(`status ${lastStatus}`);
    }
    throw new AiUnavailableError(`status ${lastStatus}`);
  } catch (error) {
    if (error instanceof AiUnavailableError) throw error;
    throw new AiUnavailableError(error instanceof Error ? error.name : "unknown error");
  }
}
