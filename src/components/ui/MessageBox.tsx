"use client";

import { useId } from "react";
import { MAX_MESSAGE_LENGTH } from "@/shared/limits";
import { SpeechBubble } from "./SpeechBubble";
import { StickerTitle } from "./StickerTitle";

export interface MessageBoxProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (text: string) => void;
  /** A problem to show under the box, or null. */
  error: string | null;
}

/** True when the text can be sent. */
export function canSend(text: string): boolean {
  return text.trim() !== "" && text.length <= MAX_MESSAGE_LENGTH;
}

/** A box for pasting the client's words. Text over the limit is kept and explained, never cut off. */
export function MessageBox({ label, placeholder, value, onChange, error }: MessageBoxProps) {
  const id = useId();
  const over = value.length - MAX_MESSAGE_LENGTH;
  const problem = over > 0 ? `Too long by ${over.toLocaleString("en")} characters. Paste only the main message.` : error;
  return (
    <div>
      <SpeechBubble
        title={
          <StickerTitle color="bg-pink">
            <label htmlFor={id}>{label}</label>
          </StickerTitle>
        }
      >
        <textarea
          id={id}
          rows={5}
          value={value}
          placeholder={placeholder}
          aria-describedby={`${id}-count ${id}-problem`}
          aria-invalid={problem !== null}
          onChange={(event) => onChange(event.target.value)}
          className="block max-h-96 resize-none border-dashed font-client text-[1.1875rem] leading-[1.6] placeholder:text-muted placeholder:opacity-100 focus:border-solid"
        />
        <p id={`${id}-count`} className={`mt-2 text-right text-sm ${over > 0 ? "font-bold text-danger" : "text-muted"}`}>
          {value.length.toLocaleString("en")} of {MAX_MESSAGE_LENGTH.toLocaleString("en")} characters
        </p>
      </SpeechBubble>
      <div id={`${id}-problem`} role="alert">
        {problem && (
          <p className="mt-4 animate-shake rounded-card border-[2.5px] border-danger bg-missing-soft p-3.5 font-bold text-danger">
            {problem}
          </p>
        )}
      </div>
    </div>
  );
}
