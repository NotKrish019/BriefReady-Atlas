import { describe, expectTypeOf, it } from "vitest";
import type { CommitAnswer, Decision, ReviewPoint } from "@/shared/types";
import type { buildBrief, buildChecklist } from "./index";

describe("the freelancer's answers never reach the brief", () => {
  // Checked by `npm run typecheck`: adding a parameter for answers fails here.
  it("cannot be passed to the brief or checklist", () => {
    expectTypeOf<Parameters<typeof buildBrief>>().toEqualTypeOf<[ReviewPoint[], Decision[]]>();
    expectTypeOf<Parameters<typeof buildChecklist>>().toEqualTypeOf<[ReviewPoint[], Decision[]]>();
    expectTypeOf<CommitAnswer>().not.toExtend<ReviewPoint>();
  });
});

describe("to build", () => {
  it.todo("labels a point Unclear when the two AI calls disagree");
  it.todo("never uses Missing when a related keyword is in the message");
  it.todo("sorts all four Sure/Guessing cases as Table 4 says");
  it.todo("puts blind spots first and asks at most three questions");
  it.todo("fills unresolved brief fields with null");
  it.todo("never marks a task start-now while a decision it needs is open");
});
