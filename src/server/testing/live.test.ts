import { writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { SAMPLE_MESSAGE, SAMPLE_REPLY } from "@/shared/sample";
import type { ReviewPoint } from "@/shared/types";
import { FRESH_MESSAGES, LIVE_MESSAGES } from "./messages";

/**
 * Real Groq calls. Skipped by `npm test`, because each model allows only 100 requests a day.
 *   LIVE_AI=1 node --env-file=.env.local node_modules/vitest/vitest.mjs run src/server/testing/live.test.ts
 * It uses stand-in rules. Add REAL_RULES=1 once Janis has pushed the real ones, LIVE_ONLY=gym,logo
 * to run some messages, and LIVE_OUT=<file> to save everything the AI said.
 */
const useRealRules = Boolean(process.env.REAL_RULES);
vi.mock("@/rules", async (original) => (useRealRules ? original() : import("./stand-in-rules")));
vi.mock("@/rules/decision-lists", async (original) => (useRealRules ? original() : import("./stand-in-lists")));

const PAUSE_MS = 28_000; // Keeps each model under 8,000 tokens a minute.
const only = process.env.LIVE_ONLY;
const results: unknown[] = [];
const aiAnswers: unknown[] = [];

const realFetch = globalThis.fetch;
globalThis.fetch = async (...args) => {
  const response = await realFetch(...args);
  const body = await response.clone().json();
  aiAnswers.push({ status: response.status, tokens: body.usage?.total_tokens, answer: body.choices?.[0]?.message?.content ?? body.error?.message });
  return response;
};

async function record<T>(name: string, run: () => Promise<T>): Promise<T> {
  if (results.length > 0) await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  aiAnswers.length = 0;
  const result = await run();
  results.push({ name, result, ai: [...aiAnswers] });
  if (process.env.LIVE_OUT) writeFileSync(process.env.LIVE_OUT, JSON.stringify(results, null, 1));
  return result;
}

function expectExactQuotes(points: ReviewPoint[], text: string) {
  for (const point of points) {
    if (point.status !== "missing") expect(text.slice(point.quote.start, point.quote.end)).toBe(point.quote.text);
  }
}

describe.skipIf(!process.env.LIVE_AI)("real AI", { timeout: 90_000 }, () => {
  it.each([...LIVE_MESSAGES, ...FRESH_MESSAGES].filter(({ name }) => !only || only.split(",").some((part) => name.includes(part))))("$name", async ({ name, text, neverConfirm, stillOpen }) => {
    const { analyseMessage } = await import("../analyse");
    const { mode, points } = await record(name, () => analyseMessage(text));
    expect(mode).toBe("ai");
    expectExactQuotes(points, text);
    if (name === "long") expect(points.map((point) => (point.status === "missing" ? "" : point.quote.text)).join()).toContain("15 March 2027");
    expect(points.filter((point) => point.status === "confirmed").map((point) => point.decisionId)).not.toContain(stillOpen ?? "none");
    for (const point of points) {
      if (point.status !== "confirmed" || !neverConfirm) continue;
      expect(point.statement).not.toMatch(neverConfirm);
    }
  });

  it.skipIf(only && !only.includes("reply"))("sample reply", async () => {
    const { analyseReply } = await import("../reply");
    const { findDecisions } = await import("@/rules/decision-lists");
    const prefix = useRealRules ? "web-" : ""; // Janis's ids are "web-ordering" and so on.
    const { mode, answers, points } = await record("reply", () =>
      analyseReply(SAMPLE_MESSAGE, SAMPLE_REPLY, findDecisions(["ordering", "photo-supplier", "deadline"].map((id) => prefix + id))));
    expect(mode).toBe("ai");
    expectExactQuotes(points, SAMPLE_REPLY);
    expect(Object.fromEntries(answers.map(({ decisionId, optionId }) => [decisionId, optionId])))
      .toEqual({ [`${prefix}ordering`]: "enquiry", [`${prefix}photo-supplier`]: "builder", [`${prefix}deadline`]: "flexible" });
  });
});
