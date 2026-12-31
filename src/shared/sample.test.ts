import { describe, expect, it } from "vitest";
import { SAMPLE_ANALYSIS, SAMPLE_COMMIT_ANSWERS, SAMPLE_MESSAGE } from "./sample";

describe("sample data keeps the contract", () => {
  it("quotes the message exactly", () => {
    for (const point of SAMPLE_ANALYSIS.points) {
      if (point.status === "missing") continue;
      const { start, end, text } = point.quote;
      expect(SAMPLE_MESSAGE.slice(start, end)).toBe(text);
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
