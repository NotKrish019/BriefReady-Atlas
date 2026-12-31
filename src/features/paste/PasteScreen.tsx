"use client";

import { useState } from "react";
import { alert, button, card, primary, textBox } from "@/features/app-shell/styles";
import { MAX_MESSAGE_LENGTH } from "@/shared/limits";
import { SAMPLE_MESSAGE } from "@/shared/sample";

export interface PasteScreenProps {
  /** True while the message is being analysed. */
  busy: boolean;
  /** A message to show the user, or null. */
  error: string | null;
  /** The message already being worked on, so going back does not lose it. */
  initialMessage?: string;
  /** Name the AI provider (Groq) on screen before this is called. */
  onSubmit: (message: string) => void;
}

export function PasteScreen({ busy, error, initialMessage = "", onSubmit }: PasteScreenProps) {
  const [message, setMessage] = useState(initialMessage);
  const empty = message.trim() === "";
  const over = Math.max(0, message.length - MAX_MESSAGE_LENGTH);

  return (
    <form
      className={card}
      onSubmit={(event) => {
        event.preventDefault();
        // Sent exactly as typed: quote positions must fit this same text.
        if (!empty && !busy && !over) onSubmit(message);
      }}
    >
      <label htmlFor="client-message" className="font-semibold">
        Paste your client&apos;s message
      </label>
      <textarea
        id="client-message"
        className={textBox}
        rows={8}
        aria-invalid={over > 0}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        aria-describedby="message-count ai-notice"
      />
      <p id="message-count" className="text-sm">
        {message.length} of {MAX_MESSAGE_LENGTH} characters
      </p>
      {over > 0 && (
        <p role="alert" className={alert}>
          {over} characters over the limit of {MAX_MESSAGE_LENGTH}. Shorten it so nothing is left out.
        </p>
      )}
      <p id="ai-notice" className="text-sm">
        When you press Review, this message is sent to our server, which hides phone numbers and email
        addresses and then sends it to <strong>Groq</strong>, an AI provider, to be read. Your project is
        saved only in this browser.
      </p>
      {error && (
        <p role="alert" className={alert}>
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={primary} disabled={busy || empty || over > 0}>
          {busy ? "Reading the message…" : "Review"}
        </button>
        <button type="button" className={button} disabled={busy} onClick={() => setMessage(SAMPLE_MESSAGE)}>
          Try a sample
        </button>
      </div>
      <p role="status" className="sr-only">
        {busy ? "Reading the message" : ""}
      </p>
    </form>
  );
}
