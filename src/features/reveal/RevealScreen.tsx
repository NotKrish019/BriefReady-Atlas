"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import art from "@/components/ui/illustrations/reveal.webp";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { alert, card, textBox } from "@/features/app-shell/styles";
import { MAX_MESSAGE_LENGTH } from "@/shared/limits";
import { SAMPLE_REPLY } from "@/shared/sample";
import type { CommitAnswer, Decision, Mismatch, ReviewMode, ReviewPoint } from "@/shared/types";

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

const outcomeText: Record<Mismatch["outcome"], string> = {
  match: "The client agrees with you",
  differs: "The client said something different",
  compare: "Judge this one yourself",
  "still-open": "Still open: the reply did not settle it",
};

export function RevealScreen(props: RevealScreenProps) {
  const { decisions, answers, busy, error, mismatches, mode, record, onSubmitReply } = props;
  const [reply, setReply] = useState(props.initialReply ?? "");
  const empty = reply.trim() === "";
  const over = Math.max(0, reply.length - MAX_MESSAGE_LENGTH);
  const wrongSure = (m: Mismatch) => m.outcome === "differs" && m.certainty === "sure";

  return (
    <ScreenFrame
      step="Reveal"
      title="Were you right?"
      intro="Paste your client's reply to compare it with your guesses."
      illustration={art}
      icon="swap"
    >
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <form
        className={card}
        onSubmit={(event) => {
          event.preventDefault();
          if (!empty && !busy && !over) onSubmitReply(reply);
        }}
      >
        <label htmlFor="client-reply" className="font-semibold">
          Paste your client&apos;s reply
        </label>
        <textarea
          id="client-reply"
          className={textBox}
          rows={5}
          aria-invalid={over > 0}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
          aria-describedby="reply-notice"
        />
        {over > 0 && (
        <p role="alert" className={alert}>
          {over} characters over the limit of {MAX_MESSAGE_LENGTH}. Shorten it so nothing is left out.
        </p>
      )}
        <p id="reply-notice" className="text-sm">
          The client&apos;s message and reply are sent to our server and to <strong>Groq</strong> to be read.
          Your own answers are not sent. If your client replied more than once, paste all their replies together.
        </p>
        {error && (
          <p role="alert" className={alert}>
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy || empty || over > 0}>
            {busy ? "Reading the reply…" : "Compare"}
          </Button>
          {props.offerSample && (
            <Button variant="secondary" disabled={busy} onClick={() => setReply(SAMPLE_REPLY)}>
              Use the sample reply
            </Button>
          )}
        </div>
      </form>

      <p role="status" className="sr-only">
        {busy ? "Reading the reply" : mismatches ? "Comparison ready below" : ""}
      </p>

      {mode === "rules-only" && (
        <p role="status" className={alert}>
          The AI did not read this reply, so your answers were not compared. Read the reply yourself, or try
          again.
        </p>
      )}

      {mismatches && (
        <section aria-label="Your answers against the reply" className="flex flex-col gap-3">
          {answers.length === 0 && <p>You skipped the Commit step, so there is nothing to compare.</p>}
          {mismatches.map((mismatch) => {
            const decision = decisions.find((d) => d.id === mismatch.decisionId);
            const answer = answers.find((a) => a.decisionId === mismatch.decisionId);
            if (!decision || !answer) return null;
            const yours = decision.options.find((o) => o.id === answer.optionId)?.label;
            const settled =
              mismatch.outcome === "still-open"
                ? props.points?.find((p) => p.decisionId === mismatch.decisionId && p.status === "confirmed")
                : undefined;
            const theirs = settled?.status === "confirmed" ? settled.quote : mismatch.quote;
            return (
              <article key={mismatch.decisionId} className={`${card} ${wrongSure(mismatch) ? "border-[5px]! border-danger!" : ""}`}>
                <h3 className="font-semibold">{decision.label}</h3>
                <p className="font-semibold">
                  {wrongSure(mismatch)
                    ? "You were sure, and it was wrong"
                    : settled
                      ? "Already settled in the first message: compare it yourself"
                      : outcomeText[mismatch.outcome]}
                </p>
                <dl className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm">You said ({answer.certainty === "sure" ? "Sure" : "Guessing"})</dt>
                    <dd>{yours}</dd>
                  </div>
                  <div>
                    <dt className="text-sm">The client&apos;s words</dt>
                    <dd>{theirs ? `“${theirs.text}”` : "Nothing on this"}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </section>
      )}

      {record && record.total > 0 && (
        <p className="text-sm">
          Your private record on this browser: {record.total} Sure answer{record.total === 1 ? "" : "s"} turned
          out wrong (
          {Object.entries(record.byCategory).map(([category, n]) => `${category}: ${n}`).join(", ")}).
        </p>
      )}
    </div>
    </ScreenFrame>
  );
}
