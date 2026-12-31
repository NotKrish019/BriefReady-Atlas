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

  it("does not lose an edit when its field drops out of the new result", () => {
    const edited = SAMPLE_BRIEF.map((f) => (f.id === "deadline" ? { ...f, value: "June", editedByUser: true } : f));
    const fresh = SAMPLE_BRIEF.filter((f) => f.id !== "deadline");
    expect(keepBriefEdits(fresh, edited).at(-1)).toMatchObject({ id: "deadline", value: "June" });
    const task = [{ ...SAMPLE_CHECKLIST[0], editedByUser: true }];
    expect(keepChecklistEdits([], task)[0].status).toBe("wait");
  });

  it("keeps an edit when the reply gives an open field a new id", () => {
    const open = { ...SAMPLE_BRIEF[0], id: "old-id", label: "Photos", value: "Mine", editedByUser: true };
    const rebuilt = { ...SAMPLE_BRIEF[0], id: "new-id", label: "Photos", value: null, editedByUser: false };
    expect(keepBriefEdits([rebuilt], [open])).toEqual([{ ...rebuilt, value: "Mine", editedByUser: true }]);
  });

  it("does not guess which field an edit belongs to when labels repeat", () => {
    const open = { ...SAMPLE_BRIEF[0], id: "old-id", label: "Photos", value: "Mine", editedByUser: true };
    const twins = ["a", "b"].map((id) => ({ ...SAMPLE_BRIEF[0], id, label: "Photos", value: null, editedByUser: false }));
    expect(keepBriefEdits(twins, [open])).toEqual([...twins, open]);
  });

  it("does not move an edit onto a different field or task that reused its id", () => {
    const field = { ...SAMPLE_BRIEF[0], id: "r1", label: "Photos", value: "Mine", editedByUser: true };
    const other = { ...field, label: "Deadline", value: "May", editedByUser: false };
    expect(keepBriefEdits([other], [field])).toEqual([other, { ...field, id: "kept-r1" }]);

    const task = { ...SAMPLE_CHECKLIST[0], id: "r1", task: "Mine", editedByUser: true };
    const otherTask = { ...task, task: "Theirs", quote: { ...task.quote, text: "something else" }, editedByUser: false };
    const merged = keepChecklistEdits([otherTask], [task]);
    expect(merged[0]).toEqual(otherTask);
    expect(merged[1]).toMatchObject({ id: "kept-r1", task: "Mine", status: "wait" });
  });

  it("returns the new result when nothing was edited", () => {
    expect(keepBriefEdits(SAMPLE_BRIEF, null)).toEqual(SAMPLE_BRIEF);
  });
});
