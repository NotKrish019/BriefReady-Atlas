"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { buzz } from "@/components/ui/haptics";
import { Icon } from "@/components/ui/Icon";
import art from "@/components/ui/illustrations/commit.webp";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import type { CommitAnswer, Decision } from "@/shared/types";
import { pickCommitDecisions, setAnswer } from "./commit-order";
import { QuestionCard } from "./QuestionCard";

export interface CommitScreenProps {
  decisions: Decision[];
  /** Called with [] when the freelancer skips this step. */
  onDone: (answers: CommitAnswer[]) => void;
}

/** Moves the keyboard and screen reader to the new question. */
function focusOn(element: HTMLElement | null) {
  element?.focus();
}

export function CommitScreen({ decisions, onDone }: CommitScreenProps) {
  const [answers, setAnswers] = useState<CommitAnswer[]>([]);
  const [index, setIndex] = useState(0);
  /** False until the first move, so opening the screen does not steal focus. */
  const [moved, setMoved] = useState(false);

  const asked = pickCommitDecisions(decisions);
  const decision = asked.at(index);
  const headingRef = moved ? focusOn : undefined;

  function goTo(next: number) {
    setIndex(next);
    setMoved(true);
  }

  function save(answer: CommitAnswer | null) {
    if (!decision) return;
    buzz(answer ? "success" : "tap");
    setAnswers(setAnswer(answers, decision.id, answer));
    goTo(index + 1);
  }

  return (
    <ScreenFrame
      step="Commit"
      title="Make your guess first"
      intro="Answer from memory, before you see the review."
      illustration={art}
      icon="question"
      action={
        decision ? (
          <Button variant="secondary" className="w-full" onClick={() => onDone([])}>
            Skip this step
          </Button>
        ) : (
          <Button className="w-full" onClick={() => onDone(answers)}>
            Show me the review
          </Button>
        )
      }
    >
      <div className="mx-auto max-w-xl @4xl:max-w-2xl">
        {asked.length > 0 && (
        <ol aria-label="Questions" className="mb-6 flex justify-center gap-2">
          {asked.map(({ id }, position) => {
            const answered = answers.some((answer) => answer.decisionId === id);
            return (
              <li
                key={id}
                aria-current={position === index ? "step" : undefined}
                className={`h-4 rounded-full border-[2.5px] border-foreground transition-all duration-500 ease-spring ${
                  position === index ? "w-10 bg-pink" : `w-4 ${answered ? "bg-sky" : "bg-surface"}`
                }`}
              >
                <span className="sr-only">
                  Question {position + 1}
                  {answered && ", answered"}
                </span>
              </li>
            );
          })}
        </ol>
        )}

        {decision ? (
          <QuestionCard
            key={decision.id}
            decision={decision}
            position={`Question ${index + 1} of ${asked.length}`}
            saved={answers.find((answer) => answer.decisionId === decision.id)}
            headingRef={headingRef}
            onSave={save}
          />
        ) : (
          <div className="animate-bubble rounded-card border-[2.5px] border-foreground bg-surface p-6 text-center shadow-pop">
            <span className="mx-auto mb-3 grid size-14 animate-stamp place-items-center rounded-full border-[2.5px] border-foreground bg-sky [animation-delay:250ms]">
              <Icon name="check" className="size-7" />
            </span>
            <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold tracking-tight outline-none">
              {asked.length === 0
                ? "Nothing to guess"
                : answers.length === 0
                  ? "Nothing answered"
                  : `${answers.length} of ${asked.length} answered`}
            </h3>
            <p className="mt-1.5">
              {asked.length === 0
                ? "There is nothing to answer for this message."
                : answers.length === 0
                  ? "That is fine. Your review still works."
                  : "Now see what your client actually said."}
            </p>
          </div>
        )}

        {index > 0 && (
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            className="mx-auto mt-5 block min-h-11 cursor-pointer px-4 font-bold underline decoration-2 underline-offset-4"
          >
            Back to question {index}
          </button>
        )}
        <p className="mt-5 flex items-center justify-center gap-2 text-[0.9375rem] text-muted">
          <Icon name="lock" className="size-4.5" />
          Your answers stay in this browser.
        </p>
      </div>
    </ScreenFrame>
  );
}
