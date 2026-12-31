import { describe, expect, it } from "vitest";
import { SAMPLE_QUESTIONS } from "@/shared/sample";
import { questionsToText } from "./copy-text";

describe("questionsToText", () => {
  it("makes one message with the questions in order", () => {
    expect(questionsToText(SAMPLE_QUESTIONS)).toBe(
      "Hi! Before I start, a few quick questions:\n\n" +
        "1. Will you send us the photos, or should we arrange them?\n" +
        "2. Should the cake form send you an enquiry, or take a paid order?\n" +
        "3. Is there a date you need this live by?",
    );
  });

  it("never tells the client about a blind spot", () => {
    expect(questionsToText(SAMPLE_QUESTIONS).toLowerCase()).not.toContain("blind");
  });

  it("leaves out a question the freelancer emptied", () => {
    const [first, ...rest] = SAMPLE_QUESTIONS;
    expect(questionsToText([{ ...first, text: "  " }, ...rest])).toContain("1. Should the cake form");
  });

  it("uses the singular for one question", () => {
    expect(questionsToText([SAMPLE_QUESTIONS[2]])).toBe(
      "Hi! Before I start, a quick question:\n\nIs there a date you need this live by?",
    );
  });
});
