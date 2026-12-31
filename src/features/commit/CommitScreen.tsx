"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import art from "@/components/ui/illustrations/commit.webp";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { alert, card } from "@/features/app-shell/styles";
import type { CommitAnswer, Decision } from "@/shared/types";
import { toAnswers, unfinished, type Picks } from "./answers";

export interface CommitScreenProps {
  decisions: Decision[];
  /** Called with [] when the freelancer skips this step. */
  onDone: (answers: CommitAnswer[]) => void;
}

const choice =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-current/40 px-3 py-2 has-checked:border-2 has-checked:border-current has-checked:font-semibold";

function Frame({ children }: { children: ReactNode }) {
  return (
    <ScreenFrame
      step="Commit"
      title="Make your guess first"
      intro="Answer before you see the review. You can skip any of it."
      illustration={art}
      icon="lock"
    >
      <div className="mx-auto max-w-2xl">{children}</div>
    </ScreenFrame>
  );
}

export function CommitScreen({ decisions, onDone }: CommitScreenProps) {
  const [picks, setPicks] = useState<Picks>({});
  const [warned, setWarned] = useState(false);
  const missing = unfinished(picks);

  if (decisions.length === 0) {
    return (
      <Frame>
        <section className={card}>
          <p>There is nothing to answer for this message.</p>
          <Button onClick={() => onDone([])}>Show the review</Button>
        </section>
      </Frame>
    );
  }

  const skip = (id: string) => {
    // The button is about to disappear, so keep the keyboard on this question.
    document.querySelector<HTMLInputElement>(`input[name="option-${id}"]`)?.focus();
    setPicks(({ [id]: _removed, ...rest }) => rest);
  };

  return (
    <Frame>
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (missing.length > 0) setWarned(true);
        else onDone(toAnswers(picks));
      }}
    >
      <p>
        Before you see the review: what do you think the answers are? This stays in your browser and never
        goes into the brief. Leave any question blank to skip it.
      </p>
      {decisions.map((decision) => {
        const pick = picks[decision.id];
        return (
          <fieldset key={decision.id} className={card}>
            <legend className="px-1 font-semibold">{decision.commitQuestion}</legend>
            <div className="flex flex-wrap gap-2">
              {decision.options.map((option) => (
                <label key={option.id} className={choice}>
                  <input
                    type="radio"
                    name={`option-${decision.id}`}
                    checked={pick?.optionId === option.id}
                    onChange={() =>
                      setPicks((now) => ({ ...now, [decision.id]: { ...now[decision.id], optionId: option.id } }))
                    }
                  />
                  {option.label}
                </label>
              ))}
            </div>
            {pick && (
              <div role="group" aria-label={`How sure are you: ${decision.commitQuestion}`} className="flex flex-wrap items-center gap-2">
                <span className="text-sm">How sure?</span>
                {(["sure", "guessing"] as const).map((certainty) => (
                  <label key={certainty} className={choice}>
                    <input
                      type="radio"
                      name={`certainty-${decision.id}`}
                      checked={pick.certainty === certainty}
                      onChange={() =>
                        setPicks((now) => ({ ...now, [decision.id]: { ...now[decision.id], certainty } }))
                      }
                    />
                    {certainty === "sure" ? "Sure" : "Guessing"}
                  </label>
                ))}
                <Button variant="secondary" onClick={() => skip(decision.id)}>
                  Skip this one
                </Button>
              </div>
            )}
          </fieldset>
        );
      })}
      {warned && missing.length > 0 && (
        <p role="alert" className={alert}>
          Choose Sure or Guessing for:{" "}
          {decisions.filter((d) => missing.includes(d.id)).map((d) => d.commitQuestion).join(" ")}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Show the review</Button>
        <Button variant="secondary" onClick={() => onDone([])}>
          Skip this step
        </Button>
      </div>
    </form>
    </Frame>
  );
}
