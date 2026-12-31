import { expect, it } from "vitest";
import { waitingText } from "./waiting-text";

const decisions = [
  { id: "photo-supplier", label: "Who supplies photos" },
  { id: "deadline", label: "Deadline" },
];

it("names every answer the task waits for", () => {
  expect(waitingText(["photo-supplier", "deadline"], decisions)).toBe("Waiting for: Who supplies photos, Deadline");
});

it("counts the answers when a name is not known", () => {
  expect(waitingText(["photo-supplier", "other"], decisions)).toBe("Waiting for 2 answers from your client");
  expect(waitingText(["deadline"], [])).toBe("Waiting for 1 answer from your client");
});
