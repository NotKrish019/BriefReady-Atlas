import { describe, expect, it } from "vitest";
import { MAX_COMMIT_QUESTIONS } from "@/shared/limits";
import { SAMPLE_ANALYSIS } from "@/shared/sample";
import type { CommitAnswer, Decision } from "@/shared/types";
import { pickCommitDecisions, setAnswer } from "./commit-order";

const decision = (id: string, impact: Decision["impact"]): Decision => ({ ...SAMPLE_ANALYSIS.decisions[0], id, impact });

describe("pickCommitDecisions", () => {
  it("puts the highest impact first and keeps ties in their order", () => {
    const picked = pickCommitDecisions([decision("a", 1), decision("b", 3), decision("c", 2), decision("d", 3)]);
    expect(picked.map(({ id }) => id)).toEqual(["b", "d", "c", "a"]);
  });

  it("asks no more than the limit", () => {
    const many = Array.from({ length: 9 }, (_, index) => decision(String(index), 2));
    expect(pickCommitDecisions(many)).toHaveLength(MAX_COMMIT_QUESTIONS);
  });
});

describe("setAnswer", () => {
  const first: CommitAnswer = { decisionId: "a", optionId: "x", certainty: "sure" };

  it("replaces an earlier answer instead of adding a second one", () => {
    const changed: CommitAnswer = { ...first, certainty: "guessing" };
    expect(setAnswer([first], "a", changed)).toEqual([changed]);
  });

  it("removes the answer when the question is skipped", () => {
    expect(setAnswer([first], "a", null)).toEqual([]);
  });
});
