"use client";

import { CopyButton } from "@/components/ui/CopyButton";
import { EditableField } from "@/components/ui/EditableField";
import art from "@/components/ui/illustrations/questions.webp";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { SpeechBubble } from "@/components/ui/SpeechBubble";
import { StickerCard } from "@/components/ui/StickerCard";
import { StickerTitle } from "@/components/ui/StickerTitle";
import type { ClientQuestion, ReviewMode } from "@/shared/types";
import { questionsToText } from "./copy-text";

export interface QuestionListProps {
  questions: ClientQuestion[];
  onChange: (questions: ClientQuestion[]) => void;
  /** With "rules-only", the screen says that we could not find something, not that the client never said it. */
  mode?: ReviewMode;
}

export function QuestionList({ questions, onChange, mode = "ai" }: QuestionListProps) {
  const count = questions.length;
  const text = questionsToText(questions);
  const hasText = questions.some((question) => question.text.trim());
  const nothingToAsk =
    mode === "ai"
      ? "Your client's message covered the main points."
      : "Our word check found no questions, so please read the message yourself.";
  return (
    <ScreenFrame
      step="Ask"
      title={count === 0 ? "Nothing left to ask" : `${count} ${count === 1 ? "thing" : "things"} to ask your client`}
      intro={count === 0 ? nothingToAsk : "Change the words and watch your message update."}
      illustration={art}
      icon="chat"
      action={hasText && <CopyButton text={text} label={count === 1 ? "Copy question" : "Copy all questions"} />}
    >
      <div className="grid items-start gap-10 @2xl:grid-cols-2 @2xl:gap-8 @5xl:gap-12">
        <ol className="space-y-4.5">
          {questions.map((question, index) => (
            <Reveal key={question.decisionId} as="li" className="animate-deal">
              <StickerCard sticker={index + 1} color={question.isBlindSpot ? "bg-pink" : "bg-sky"}>
                <EditableField
                  label={`Question ${index + 1}`}
                  value={question.text}
                  onChange={(newText) =>
                    onChange(questions.map((other) => (other === question ? { ...question, text: newText } : other)))
                  }
                  badge={
                    question.isBlindSpot && (
                      <span className="rotate-3 animate-wiggle rounded-lg border-2 border-foreground bg-pink-soft px-2 py-0.5 text-sm font-bold">
                        Blind spot
                      </span>
                    )
                  }
                >
                  {question.isBlindSpot && (
                    <p>
                      {mode === "ai"
                        ? "You were sure, but the client never said this."
                        : "You were sure, but we couldn't find this in the message. Please check."}
                    </p>
                  )}
                </EditableField>
              </StickerCard>
            </Reveal>
          ))}
        </ol>
        {hasText && (
          <Reveal className="origin-bottom-right animate-bubble @2xl:sticky @2xl:top-8">
            <SpeechBubble tail="right" title={<StickerTitle color="bg-sky">Your message</StickerTitle>}>
              <p className="wrap-anywhere whitespace-pre-line">{text}</p>
            </SpeechBubble>
          </Reveal>
        )}
      </div>
    </ScreenFrame>
  );
}
