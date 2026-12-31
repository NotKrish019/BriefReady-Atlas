import { describe, expect, it } from "vitest";
import { SAMPLE_CHECKLIST } from "@/shared/sample";
import { checklistToText } from "./copy-text";

describe("checklistToText", () => {
  it("keeps tasks that can start apart from tasks that must wait", () => {
    expect(checklistToText(SAMPLE_CHECKLIST)).toBe(
      "Start now\n- Item cards with weight and price\n\nWait for the client's answer\n- Add photos of the cakes",
    );
  });

  it("leaves out an empty group", () => {
    expect(checklistToText([SAMPLE_CHECKLIST[0]])).toBe("Start now\n- Item cards with weight and price");
  });

  it("marks edited tasks with (my edit)", () => {
    expect(checklistToText([{ ...SAMPLE_CHECKLIST[0], task: "Card layout", editedByUser: true }])).toBe(
      "Start now\n- Card layout (my edit)",
    );
  });

  it("returns empty text when every task is blank", () => {
    expect(checklistToText([{ ...SAMPLE_CHECKLIST[0], task: "   " }])).toBe("");
  });
});
