import { describe, expect, it } from "vitest";
import { SAMPLE_ANALYSIS, SAMPLE_COMMIT_ANSWERS, SAMPLE_MESSAGE, SAMPLE_REPLY_RESULT } from "@/shared/sample";
import { commitDecisions, initialProject, reduce, type Project } from "./flow";

const analysed = reduce(initialProject, { type: "analysed", message: SAMPLE_MESSAGE, analysis: SAMPLE_ANALYSIS });
const committed = reduce(analysed, { type: "committed", answers: SAMPLE_COMMIT_ANSWERS });

describe("flow", () => {
  it("shows Commit before anything from the review", () => {
    expect(analysed.step).toBe("commit");
  });

  it("moves to the review after answering or skipping", () => {
    expect(committed.step).toBe("review");
    expect(reduce(analysed, { type: "committed", answers: [] })).toMatchObject({ step: "review", answers: [] });
  });

  it("cannot change answers once the review has been seen", () => {
    const back = reduce(committed, { type: "go", step: "commit" });
    expect(back.step).toBe("review");
    const again = reduce(committed, { type: "committed", answers: [] });
    expect(again.answers).toEqual(SAMPLE_COMMIT_ANSWERS);
  });

  it("does not jump to later steps before Commit is done", () => {
    expect(reduce(analysed, { type: "go", step: "review" }).step).toBe("commit");
  });

  it("goes back to Paste and between later steps", () => {
    expect(reduce(analysed, { type: "go", step: "paste" }).step).toBe("paste");
    expect(reduce(committed, { type: "go", step: "start" }).step).toBe("start");
  });

  it("keeps answers when the same message is analysed again", () => {
    const again = reduce(committed, { type: "analysed", message: SAMPLE_MESSAGE, analysis: SAMPLE_ANALYSIS });
    expect(again).toMatchObject({ step: "review", answers: SAMPLE_COMMIT_ANSWERS });
  });

  it("keeps answers and edits when a rules-only review is retried", () => {
    const first = reduce(initialProject, {
      type: "analysed", message: "m", analysis: { ...SAMPLE_ANALYSIS, mode: "rules-only" },
    });
    const done = reduce(first, { type: "committed", answers: SAMPLE_COMMIT_ANSWERS });
    const edited = reduce(done, { type: "brief", brief: [] });
    const retried = reduce(edited, { type: "analysed", message: "m", analysis: SAMPLE_ANALYSIS });
    expect(retried).toMatchObject({ committed: true, step: "review", brief: [], answers: SAMPLE_COMMIT_ANSWERS });
    expect(retried.analysis?.mode).toBe("ai");
  });

  it("starts fresh for a different message", () => {
    const other: Project = reduce(committed, { type: "analysed", message: "x", analysis: SAMPLE_ANALYSIS });
    expect(other).toMatchObject({ step: "commit", answers: [], reveal: null, committed: false });
  });

  it("clears everything", () => {
    expect(reduce(committed, { type: "clear" })).toEqual(initialProject);
  });

  it("keeps the reply result", () => {
    const next = reduce(committed, {
      type: "replied", reply: "r", result: SAMPLE_REPLY_RESULT, mismatches: [], points: [],
    });
    expect(next.reveal?.mode).toBe("ai");
  });

  it("asks Commit about six decisions at most, highest impact first", () => {
    const many = Array.from({ length: 8 }, (_, i) => ({
      ...SAMPLE_ANALYSIS.decisions[0], id: `d${i}`, impact: (i === 7 ? 3 : 1) as 1 | 3,
    }));
    const picked = commitDecisions(many);
    expect(picked).toHaveLength(6);
    expect(picked[0].id).toBe("d7");
  });
});
