import { describe, expect, it } from "vitest";
import { SAMPLE_ANALYSIS, SAMPLE_MESSAGE, SAMPLE_REPLY_RESULT } from "@/shared/sample";
import type { ReviewPoint } from "@/shared/types";
import { splitMessage } from "./segments";

const point = (id: string, start: number, end: number): ReviewPoint => ({
  id, label: id, decisionId: null, status: "confirmed", kind: "feature", statement: id,
  quote: { text: "", source: "request", start, end },
});

describe("splitMessage", () => {
  it("never changes the client's message", () => {
    const parts = splitMessage(SAMPLE_MESSAGE, SAMPLE_ANALYSIS.points);
    expect(parts.map((part) => part.text).join("")).toBe(SAMPLE_MESSAGE);
  });

  it("marks exactly the words each point quotes", () => {
    const parts = splitMessage(SAMPLE_MESSAGE, SAMPLE_ANALYSIS.points);
    const marked = parts.filter((part) => part.pointIds.length > 0);
    expect(marked.map((part) => [part.text, part.pointIds])).toEqual([
      ["modern", ["p3"]],
      ["cards for each item with weight and price", ["p1"]],
      ["a customisable cake form", ["p2"]],
      ["photos of the cakes", ["p6"]],
    ]);
  });

  it("does not mark the message with quotes from the reply", () => {
    expect(splitMessage(SAMPLE_MESSAGE, SAMPLE_REPLY_RESULT.points)).toEqual([
      { text: SAMPLE_MESSAGE, start: 0, pointIds: [] },
    ]);
  });

  it("handles overlapping quotes", () => {
    expect(splitMessage("abcdef", [point("x", 1, 4), point("y", 2, 5)])).toEqual([
      { text: "a", start: 0, pointIds: [] },
      { text: "b", start: 1, pointIds: ["x"] },
      { text: "cd", start: 2, pointIds: ["x", "y"] },
      { text: "e", start: 4, pointIds: ["y"] },
      { text: "f", start: 5, pointIds: [] },
    ]);
  });
});
