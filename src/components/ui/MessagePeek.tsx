"use client";

import { createContext, useEffect, useId, useRef, useState } from "react";
import { buzz } from "./haptics";
import { Icon } from "./Icon";

/** The client's message, for the steps that keep it at hand. ScreenFrame shows the tab when it is set. */
export const ClientMessage = createContext<string | null>(null);

/**
 * The client's own words, one tap away on every step after the review.
 * It starts below the illustration and never covers it. Opening it moves the content down.
 * The tab follows the scroll on the screen edge, and stays open so the message can be read while editing.
 */
export function MessagePeek({ message }: { message: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);

  // On a phone the card can open behind the main button, which stays at the bottom of the screen.
  useEffect(() => {
    if (!open || !card.current) return;
    const hidden = card.current.getBoundingClientRect().bottom - (window.innerHeight - 112);
    if (hidden <= 0) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: hidden, behavior: still ? "auto" : "smooth" });
  }, [open]);

  return (
    <div
      className="sticky top-4 z-20"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        button.current?.focus();
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          buzz("tap");
          setOpen(!open);
        }}
        className="absolute top-0 -right-5 flex min-h-12 w-9 cursor-pointer flex-col items-center justify-center gap-2 rounded-l-xl border-[2.5px] border-r-0 border-foreground bg-pink py-3 font-extrabold shadow-[0_4px_0_var(--foreground)] transition-colors duration-200 hover:bg-pink-soft @2xl:-right-10 @4xl:w-10"
      >
        <Icon key={String(open)} name={open ? "cross" : "chat"} className="size-5 animate-stamp" />
        <span className="sr-only @4xl:not-sr-only @4xl:rotate-180 @4xl:[writing-mode:vertical-rl]">Their message</span>
      </button>
      <div id={id} ref={card} hidden={!open} className="mx-auto max-w-6xl pr-8 pb-9 @2xl:pr-4 @6xl:pr-0">
        <div className="relative origin-top-right animate-bubble rounded-card border-[2.5px] border-foreground bg-surface shadow-pop">
          <svg aria-hidden="true" viewBox="0 0 18 30" className="absolute top-2 left-full -ml-[2.5px] h-7.5 w-4.5">
            <path d="M0 2 16 12 0 28" className="fill-surface stroke-foreground" strokeWidth="2.5" strokeLinejoin="round" />
          </svg>
          <p
            tabIndex={0}
            role="region"
            aria-label="Their message"
            className="max-h-[40dvh] overflow-y-auto rounded-card p-5 font-client text-lg leading-relaxed wrap-anywhere whitespace-pre-wrap"
          >
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
