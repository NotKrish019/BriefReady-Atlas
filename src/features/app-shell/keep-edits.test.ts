import { describe, expect, it } from "vitest";
import { SAMPLE_BRIEF, SAMPLE_CHECKLIST } from "@/shared/sample";
import { keepBriefEdits, keepChecklistEdits } from "./keep-edits";

describe("keeping the user's edits", () => {
  it("keeps edited brief text and takes everything else from the new result", () => {
    const edited = SAMPLE_BRIEF.map((f) => (f.id === "deadline" ? { ...f, value: "June", editedByUser: true } : f));
    const fresh = SAMPLE_BRIEF.map((f) => ({ ...f, value: "new" }));
    const merged = keepBriefEdits(fresh, edited);
    expect(merged.find((f) => f.id === "deadline")).toMatchObject({ value: "June", editedByUser: true });
    expect(merged.find((f) => f.id === "p1")?.value).toBe("new");
  });

  it("never carries an old start-now status over a new wait", () => {
    const edited = SAMPLE_CHECKLIST.map((i) => ({ ...i, task: "mine", editedByUser: true, status: "start-now" as const, waitingOn: [] }));
    const merged = keepChecklistEdits(SAMPLE_CHECKLIST, edited);
    expect(merged[1]).toMatchObject({ task: "mine", status: "wait", waitingOn: ["photo-supplier"] });
  });

  it("returns the new result when nothing was edited", () => {
    expect(keepBriefEdits(SAMPLE_BRIEF, null)).toEqual(SAMPLE_BRIEF);
  });
});
