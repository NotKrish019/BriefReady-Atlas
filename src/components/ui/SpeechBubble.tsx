import type { ReactNode } from "react";

/** A message on a dotted background. The tail points to whoever is speaking. */
export function SpeechBubble({ title, tail = "left", children }: { title: ReactNode; tail?: "left" | "right"; children: ReactNode }) {
  return (
    <div className="relative rounded-card bg-background bg-[radial-gradient(var(--sky)_1.5px,transparent_1.6px)] bg-size-[18px_18px] p-4 pt-8 pb-10">
      <div className="absolute -top-4 left-4">{title}</div>
      <div className="relative rounded-card border-[2.5px] border-foreground bg-surface p-4.5 shadow-pop">
        {children}
        <svg
          aria-hidden="true"
          viewBox="0 0 34 26"
          className={`absolute top-full w-8.5 overflow-visible ${tail === "left" ? "left-7" : "right-7 -scale-x-100"}`}
        >
          <path className="fill-foreground" d="M8 0h26L8 26z" />
          <path className="fill-surface" d="M10.5-1h21l-21 21z" />
        </svg>
      </div>
    </div>
  );
}
