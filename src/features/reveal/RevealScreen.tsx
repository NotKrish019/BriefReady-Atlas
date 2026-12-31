"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import art from "@/components/ui/illustrations/reveal.webp";
import { canSend, MessageBox } from "@/components/ui/MessageBox";
import { ReadingCard } from "@/components/ui/ReadingCard";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { SAMPLE_REPLY } from "@/shared/sample";
import type { CommitAnswer, Decision, Mismatch, ReviewMode, ReviewPoint } from "@/shared/types";
import { MismatchCard } from "./MismatchCard";
import { isWrongSure, sortForReveal } from "./reveal-order";

export interface RevealScreenProps {
  decisions: Decision[];
  answers: CommitAnswer[];
  busy: boolean;
  error: string | null;
  /** null until the client's reply has been compared. */
  mismatches: Mismatch[] | null;
  /** How the last reply was read, or null if there has been none. */
  mode?: ReviewMode | null;
  /** The last reply submitted. */
  initialReply?: string;
  /** Offer the sample reply button (only makes sense for the sample message). */
  offerSample?: boolean;
  /** The review of the first message. */
  points?: ReviewPoint[];
  /** Private record: Sure answers that turned out wrong, on this browser. */
  record?: { total: number; byCategory: Record<string, number | undefined> };
  onSubmitReply: (reply: string) => void;
}

function showFromTop(element: HTMLElement | null) {
  if (element) window.scrollTo(0, 0);
}

export function RevealScreen(props: RevealScreenProps) {
  const { decisions, answers, busy, error, mismatches, mode, record, onSubmitReply } = props;
  const [reply, setReply] = useState(props.initialReply ?? "");
  const [editing, setEditing] = useState(false);
  const ready = canSend(reply);

  const recordBanner = record && record.total > 0 && (
    <p className="mt-6 flex items-center gap-2 rounded-card border-[2px] border-line bg-background px-4 py-3 text-sm font-semibold text-foreground-soft">
      <Icon name="lock" className="size-4 shrink-0" />
      <span>
        Your private record on this browser: {record.total} Sure answer{record.total === 1 ? "" : "s"} turned
        out wrong (
        {Object.entries(record.byCategory).map(([category, n]) => `${category}: ${n}`).join(", ")}).
      </span>
    </p>
  );

  if (mismatches && !editing && !busy && !error) {
    const skippedCommit = answers.length === 0;
    const wrong = mismatches.filter(isWrongSure).length;
    return (
      <div key="result" ref={showFromTop}>
        <ScreenFrame
          step="Reveal"
          title={
            skippedCommit
              ? "Reply added to your review"
              : wrong > 0
                ? "Good thing you asked!"
                : "Here is how you did"
          }
          intro={
            skippedCommit
              ? "You skipped the Commit step, so there are no guesses to compare."
              : wrong > 0
                ? `You were sure about ${wrong} ${wrong === 1 ? "thing" : "things"} your client sees differently.`
                : "None of your Sure answers turned out wrong."
          }
          illustration={art}
          icon="swap"
        >
          {mode === "rules-only" && (
            <p role="status" className="mb-6 rounded-card border-[2.5px] border-foreground bg-unclear-soft p-4 shadow-pop">
              <strong>The AI did not read this reply,</strong> so your answers were not compared. Read the
              reply yourself, or try again.
            </p>
          )}
          {skippedCommit ? (
            <div className="mx-auto max-w-lg animate-bubble rounded-card border-[2.5px] border-dashed border-foreground bg-background p-6 text-center shadow-pop">
              <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full border-[2.5px] border-foreground bg-highlight">
                <Icon name="check" className="size-6" />
              </span>
              <h3 className="text-xl font-extrabold tracking-tight text-foreground">
                Nothing to grade this time
              </h3>
              <p className="mt-1.5 text-foreground-soft">
                Your client&rsquo;s reply is merged into <strong>Review</strong>, <strong>Brief</strong>, and{" "}
                <strong>Start</strong>. Next time, answer the Commit step to catch your blind spots here.
              </p>
            </div>
          ) : (
            <ul className="grid items-start gap-5 @2xl:grid-cols-2 @4xl:gap-6">
              {sortForReveal(mismatches).map((mismatch) => {
                const decision = decisions.find(({ id }) => id === mismatch.decisionId);
                const answer = answers.find(({ decisionId }) => decisionId === mismatch.decisionId);
                const option = decision?.options.find(({ id }) => id === answer?.optionId);
                if (!decision || !answer || !option) return null;
                const settled =
                  mismatch.outcome === "still-open"
                    ? props.points?.find((p) => p.decisionId === mismatch.decisionId && p.status === "confirmed")
                    : undefined;
                return (
                  <MismatchCard
                    key={decision.id}
                    mismatch={mismatch}
                    label={decision.label}
                    answer={option.label}
                    settledQuote={settled?.status === "confirmed" ? settled.quote : undefined}
                  />
                );
              })}
            </ul>
          )}
          {recordBanner}
          <div className="mx-auto mt-7 max-w-md">
            <Button variant="secondary" className="w-full" onClick={() => setEditing(true)}>
              Change the reply
            </Button>
          </div>
          <p role="status" className="sr-only">
            Comparison ready above
          </p>
        </ScreenFrame>
      </div>
    );
  }

  return (
    <ScreenFrame
      key="ask"
      step="Reveal"
      title="Were you right?"
      intro="Paste their reply to see how your guesses compare."
      illustration={art}
      icon="swap"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (ready && !busy) {
            setEditing(false);
            onSubmitReply(reply);
          }
        }}
        className="mx-auto mt-2 max-w-2xl"
      >
        {mode === "rules-only" && (
          <p role="status" className="mb-5 rounded-card border-[2.5px] border-foreground bg-unclear-soft p-4 shadow-pop">
            <strong>The AI did not read this reply,</strong> so your answers were not compared. Read the
            reply yourself, or try again.
          </p>
        )}
        {busy ? (
          <ReadingCard text="Reading your client's reply…" />
        ) : (
          <>
            <MessageBox
              label="Their reply"
              placeholder="Paste the client's reply here"
              value={reply}
              onChange={setReply}
              error={error}
            />
            <p className="mt-4 flex items-start gap-2 rounded-card border-[2px] border-line bg-background px-4 py-3 text-sm leading-snug text-foreground-soft">
              <Icon name="lock" className="mt-0.5 size-4 shrink-0" />
              <span>
                The client&apos;s message and reply are sent to <strong>Groq</strong> to be read. Your own
                answers stay in this browser.
              </span>
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button type="submit" className="flex-1" disabled={!ready || busy}>
                Compare
              </Button>
              {props.offerSample && (
                <Button variant="secondary" disabled={busy} onClick={() => setReply(SAMPLE_REPLY)}>
                  Use the sample reply
                </Button>
              )}
              {mismatches && (
                <Button variant="secondary" disabled={busy} onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              )}
            </div>
          </>
        )}
        {recordBanner}
        <p role="status" className="sr-only">
          {busy ? "Reading the reply" : ""}
        </p>
      </form>
    </ScreenFrame>
  );
}
