import { describe, expect, it } from "vitest";
import { SAMPLE_MISMATCHES } from "@/shared/sample";
import type { Mismatch } from "@/shared/types";
import { isWrongSure, sortForReveal } from "./reveal-order";

const item = (decisionId: string, outcome: Mismatch["outcome"], certainty: Mismatch["certainty"]): Mismatch => ({
  decisionId, outcome, certainty, quote: null,
});

describe("isWrongSure", () => {
  it("needs both a different answer and Sure", () => {
    expect(isWrongSure(item("a", "differs", "sure"))).toBe(true);
    expect(isWrongSure(item("a", "differs", "guessing"))).toBe(false);
    expect(isWrongSure(item("a", "match", "sure"))).toBe(false);
    expect(isWrongSure(item("a", "compare", "sure"))).toBe(false);
  });
});

describe("sortForReveal", () => {
  it("puts wrong Sure answers first and matches last", () => {
    const sorted = sortForReveal([
      item("match", "match", "sure"),
      item("open", "still-open", "sure"),
      item("guess", "differs", "guessing"),
      item("compare", "compare", "sure"),
      item("wrong", "differs", "sure"),
    ]);
    expect(sorted.map(({ decisionId }) => decisionId)).toEqual(["wrong", "guess", "compare", "open", "match"]);
  });

  it("opens the sample with the photo answer", () => {
    expect(sortForReveal(SAMPLE_MISMATCHES)[0].decisionId).toBe("photo-supplier");
  });
});
