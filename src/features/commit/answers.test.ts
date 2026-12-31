import { describe, expect, it } from "vitest";
import { toAnswers, unfinished } from "./answers";

const picks = { a: { optionId: "x", certainty: "sure" as const }, b: { optionId: "y" } };

describe("commit picks", () => {
  it("keeps only answers with both an option and a certainty", () => {
    expect(toAnswers(picks)).toEqual([{ decisionId: "a", optionId: "x", certainty: "sure" }]);
  });

  it("lists the ones still missing Sure or Guessing", () => {
    expect(unfinished(picks)).toEqual(["b"]);
  });
});
