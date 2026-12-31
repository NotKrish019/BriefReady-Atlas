"use client";

import { useState, type Ref } from "react";
import { buzz } from "@/components/ui/haptics";
import { Icon } from "@/components/ui/Icon";
import { order } from "@/components/ui/motion";
import type { CommitAnswer, Decision } from "@/shared/types";

const CERTAINTIES = [
  { value: "sure", word: "Sure", note: "I would bet on it", look: "bg-sky" },
  { value: "guessing", word: "Guessing", note: "Could be wrong", look: "border-dashed bg-surface" },
] as const;

const PRESS =
  "w-full cursor-pointer rounded-control border-[2.5px] border-foreground font-bold transition duration-300 ease-spring hover:-translate-y-0.5 active:translate-y-[5px] active:shadow-none active:duration-75";

export interface QuestionCardProps {
  decision: Decision;
  position: string;
  /** The answer given earlier, when the freelancer comes back. */
  saved: CommitAnswer | undefined;
  headingRef: Ref<HTMLHeadingElement> | undefined;
  /** null means skipped. */
  onSave: (answer: CommitAnswer | null) => void;
}

/** First tap what you think, then how sure you are. The second tap moves on. */
export function QuestionCard({ decision, position, saved, headingRef, onSave }: QuestionCardProps) {
  const [optionId, setOptionId] = useState(saved?.optionId ?? null);
  return (
    <div className="animate-deal rounded-card border-[2.5px] border-foreground bg-surface p-5 shadow-pop @4xl:p-8">
      <p className="text-sm font-bold text-muted">{position}</p>
      <h3 ref={headingRef} tabIndex={-1} className="mt-1 mb-4 text-2xl leading-tight font-extrabold tracking-tight outline-none">
        {decision.commitQuestion}
      </h3>
      <div role="group" aria-label="Your answer" className="grid gap-3 @4xl:grid-cols-2">
        {decision.options.map((option, index) => {
          const picked = option.id === optionId;
          return (
            <div key={option.id} style={order(index + 1)} className="animate-deal">
              <button
                type="button"
                aria-pressed={picked}
                onClick={() => {
                  buzz("select");
                  setOptionId(option.id);
                }}
                className={`${PRESS} flex min-h-14 items-center gap-3 px-4 py-2 text-left text-lg ${
                  picked ? "translate-y-[5px]! bg-pink shadow-none" : "bg-surface shadow-pop"
                }`}
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full border-[2.5px] border-foreground bg-surface">
                  {picked && <Icon name="check" className="size-4 animate-stamp" />}
                </span>
                {option.label}
              </button>
            </div>
          );
        })}
      </div>

      {optionId && (
        <div role="group" aria-labelledby={`${decision.id}-certainty`} className="mt-7">
          <p id={`${decision.id}-certainty`} className="mb-3 text-lg font-bold">How sure are you?</p>
          <div className="grid grid-cols-2 gap-3">
            {CERTAINTIES.map(({ value, word, note, look }, index) => (
              <div key={value} style={order(index)} className="animate-bubble">
                <button
                  type="button"
                  aria-pressed={saved?.optionId === optionId && saved.certainty === value}
                  onClick={() => onSave({ decisionId: decision.id, optionId, certainty: value })}
                  className={`${PRESS} px-2 py-3 shadow-pop aria-pressed:ring-4 aria-pressed:ring-pink ${look}`}
                >
                  <span className="block text-xl font-extrabold">{word}</span>
                  <span className="block text-sm">{note}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => onSave(null)}
        className="mx-auto mt-5 block min-h-11 cursor-pointer px-4 font-bold underline decoration-2 underline-offset-4"
      >
        I don&apos;t know, skip it
      </button>
    </div>
  );
}
