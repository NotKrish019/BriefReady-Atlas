import { describe, expect, it } from "vitest";
import {
  SAMPLE_COMMIT_ANSWERS, SAMPLE_MISMATCHES, SAMPLE_REPLY_RESULT,
} from "@/shared/sample";
import type { CommitAnswer, ReplyAnswer } from "@/shared/types";
import { compareReply } from "./compare-reply";

const sure: CommitAnswer = { decisionId: "photo-supplier", optionId: "client", certainty: "sure" };
const says = (optionId: string | null): ReplyAnswer => ({
  decisionId: "photo-supplier", optionId, statement: "s",
  quote: { text: "q", source: "reply", start: 0, end: 1 },
});

describe("compareReply", () => {
  it("matches the sample", () => {
    expect(compareReply(SAMPLE_COMMIT_ANSWERS, SAMPLE_REPLY_RESULT.answers)).toEqual(SAMPLE_MISMATCHES);
  });

  it("says match when the reply picks the same option", () => {
    expect(compareReply([sure], [says("client")])[0]).toMatchObject({ outcome: "match", certainty: "sure" });
  });

  it("is still open when the reply says nothing on the decision", () => {
    expect(compareReply([sure], [])).toEqual([
      { decisionId: "photo-supplier", outcome: "still-open", certainty: "sure", quote: null },
    ]);
  });

  it("asks the freelancer to judge a reply that fits no option", () => {
    expect(compareReply([sure], [says(null)])[0].outcome).toBe("compare");
  });

  it("asks the freelancer to judge a reply that says two different things", () => {
    expect(compareReply([sure], [says("client"), says("builder")])[0].outcome).toBe("compare");
  });
});
