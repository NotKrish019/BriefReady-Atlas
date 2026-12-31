import { describe, expect, it } from "vitest";
import { SAMPLE_BRIEF } from "@/shared/sample";
import { briefToText, editField } from "./brief-text";

describe("briefToText", () => {
  it("says To be confirmed for every open field", () => {
    expect(briefToText(SAMPLE_BRIEF)).toBe(
      "Item cards: A card for each item, with weight and price\n" +
        "Cake photos: Photos of the cakes\n" +
        "How customers order: To be confirmed\n" +
        "Who supplies photos: To be confirmed\n" +
        "Deadline: To be confirmed",
    );
  });

  it("marks edited text so it is not taken for the client's words", () => {
    expect(briefToText([editField(SAMPLE_BRIEF[4], "1 March")])).toBe("Deadline: 1 March (my edit)");
  });
});

describe("editField", () => {
  it("marks the field as edited and keeps the client's quote unchanged", () => {
    const edited = editField(SAMPLE_BRIEF[0], "Cards with photos");
    expect(edited).toEqual({ ...SAMPLE_BRIEF[0], value: "Cards with photos", editedByUser: true });
  });

  it("goes back to To be confirmed when emptied", () => {
    expect(editField(SAMPLE_BRIEF[0], "  ")).toMatchObject({ value: null, editedByUser: false });
  });
});
