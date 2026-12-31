"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import art from "@/components/ui/illustrations/paste.webp";
import { canSend, MessageBox } from "@/components/ui/MessageBox";
import { ReadingCard } from "@/components/ui/ReadingCard";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { StickerCard } from "@/components/ui/StickerCard";
import { SAMPLE_MESSAGE } from "@/shared/sample";

const RESULTS = [
  { icon: "check", color: "bg-confirmed-bold", name: "Confirmed", text: "They said it, with their exact words." },
  { icon: "wave", color: "bg-unclear-bold", name: "Unclear", text: "They said it, but it could mean two things." },
  { icon: "cross", color: "bg-missing-bold", name: "Missing", text: "They never said it, so ask first." },
] as const;

export interface PasteScreenProps {
  /** True while the message is being analysed. */
  busy: boolean;
  /** A message to show the user, or null. */
  error: string | null;
  /** The message already being worked on, so going back does not lose it. */
  initialMessage?: string;
  /** Development sample mode only: offers the one message that mode accepts. */
  offerSample?: boolean;
  /** Name the AI provider (Groq) on screen before this is called. */
  onSubmit: (message: string) => void;
}

export function PasteScreen({ busy, error, initialMessage = "", offerSample = false, onSubmit }: PasteScreenProps) {
  const [message, setMessage] = useState(initialMessage);
  const ready = canSend(message);

  function submit() {
    // Sent exactly as typed: quote positions must fit this same text.
    if (ready && !busy) onSubmit(message);
  }

  return (
    <ScreenFrame
      step="Paste"
      title="What did your client send?"
      intro="See what they really said, and what they left out."
      illustration={art}
      icon="clipboard"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="mx-auto mt-2 grid max-w-2xl items-start gap-10 @4xl:max-w-none @4xl:grid-cols-[3fr_2fr] @4xl:gap-12"
      >
        <div>
          {busy ? (
            <ReadingCard text="Hiding personal details and reading your client's message…" />
          ) : (
            <>
              <MessageBox
                label="Their message"
                placeholder="Paste the client's message here"
                value={message}
                onChange={setMessage}
                error={error}
              />

              <p className="mt-4 flex items-start gap-2 rounded-card border-[2px] border-line bg-background px-4 py-3 text-sm leading-snug text-foreground-soft">
                <Icon name="lock" className="mt-0.5 size-4 shrink-0" />
                <span>
                  When you press Review, this message goes to <strong>Groq</strong>, an AI service. Phone
                  numbers and email addresses are hidden first. Your project stays in this browser.
                </span>
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Button type="submit" className="flex-1" disabled={!ready || busy}>
                  Review
                </Button>
                {offerSample && (
                  <Button variant="secondary" disabled={busy} onClick={() => setMessage(SAMPLE_MESSAGE)}>
                    Try a made-up sample
                  </Button>
                )}
              </div>
            </>
          )}
          <p role="status" className="sr-only">
            {busy ? "Reading the message" : ""}
          </p>
        </div>

        {/* Phones skip this, so the message box and button stay close together. */}
        <aside className="hidden @4xl:block">
          <h3 className="mb-5 text-2xl font-extrabold tracking-tight">What you get back</h3>
          <ul className="space-y-5">
            {RESULTS.map(({ icon, color, name, text }) => (
              <Reveal key={name} as="li" className="animate-deal">
                <StickerCard sticker={<Icon name={icon} className="size-5" />} color={color}>
                  <p className="text-xl font-extrabold tracking-tight">{name}</p>
                  <p className="text-foreground-soft">{text}</p>
                </StickerCard>
              </Reveal>
            ))}
          </ul>
        </aside>
      </form>
    </ScreenFrame>
  );
}
