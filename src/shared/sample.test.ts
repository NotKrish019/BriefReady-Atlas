import { describe, expect, it } from "vitest";
import {
  SAMPLE_ANALYSIS, SAMPLE_BRIEF, SAMPLE_CHECKLIST, SAMPLE_COMMIT_ANSWERS,
  SAMPLE_MESSAGE, SAMPLE_REPLY, SAMPLE_REPLY_RESULT,
} from "./sample";
import type { Quote } from "./types";

describe("sample data keeps the contract", () => {
  it("quotes the client exactly", () => {
    const points = [...SAMPLE_ANALYSIS.points, ...SAMPLE_REPLY_RESULT.points];
    const quotes: Quote[] = points.flatMap((p) => (p.status === "missing" ? [] : [p.quote]));
    expect(quotes.length).toBeGreaterThan(0);
    for (const { source, start, end, text } of quotes) {
      const clientText = source === "request" ? SAMPLE_MESSAGE : SAMPLE_REPLY;
      expect(clientText.slice(start, end)).toBe(text);
    }
  });

  it("only fills the brief from confirmed points, and waits for open decisions", () => {
    const confirmed = SAMPLE_ANALYSIS.points.filter((p) => p.status === "confirmed").map((p) => p.id);
    for (const field of SAMPLE_BRIEF) expect(field.value !== null).toBe(confirmed.includes(field.id));
    for (const item of SAMPLE_CHECKLIST) {
      expect(confirmed).toContain(item.id);
      expect(item.status === "wait").toBe(item.waitingOn.length > 0);
    }
  });

  it("only refers to decisions and options that exist", () => {
    const byId = new Map(SAMPLE_ANALYSIS.decisions.map((d) => [d.id, d]));
    for (const point of SAMPLE_ANALYSIS.points) {
      if (point.decisionId) expect(byId.has(point.decisionId)).toBe(true);
    }
    for (const answer of SAMPLE_COMMIT_ANSWERS) {
      const options = byId.get(answer.decisionId)?.options.map((o) => o.id);
      expect(options).toContain(answer.optionId);
    }
  });
});
