"use client";

import { useEffect, useState } from "react";
import { Burst } from "./Burst";
import { Button } from "./Button";
import { buzz } from "./haptics";
import { Icon } from "./Icon";

export interface CopyButtonProps {
  /** Exactly what goes on the clipboard. */
  text: string;
  label?: string;
}

export function CopyButton({ text, label = "Copy" }: CopyButtonProps) {
  /** attempt changes on every press, so the animation and timer start again. */
  const [{ result, attempt }, setState] = useState({ result: "idle", attempt: 0 });

  useEffect(() => {
    if (result !== "copied") return;
    const timer = setTimeout(() => setState({ result: "idle", attempt }), 2200);
    return () => clearTimeout(timer);
  }, [result, attempt]);

  async function copy() {
    let next = "copied";
    try {
      // Browsers block this when the page is not on https or localhost.
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed";
    }
    buzz(next === "copied" ? "success" : "error");
    setState({ result: next, attempt: attempt + 1 });
  }

  const copied = result === "copied";
  const failed = result === "failed";
  return (
    <div className="relative">
      <Button onClick={copy} className={`w-full ${copied ? "border-foreground! bg-confirmed!" : ""}`}>
        {copied ? (
          <span key={attempt} className="flex animate-stamp items-center gap-2">
            <Icon name="check" className="size-5 animate-draw [stroke-dasharray:24]" />
            Copied
          </span>
        ) : (
          label
        )}
      </Button>
      <p role="status" className={failed ? "mt-2 text-center font-semibold text-danger" : "sr-only"}>
        {copied && "Copied"}
        {failed && "Could not copy. Select the text and copy it yourself."}
      </p>
      {copied && <Burst key={`burst-${attempt}`} />}
      {copied && (
        <svg
          key={`plane-${attempt}`}
          aria-hidden="true"
          viewBox="0 0 80 72"
          className="pointer-events-none absolute bottom-10 left-[calc(50%-2rem)] w-16 animate-fly stroke-foreground stroke-4 motion-reduce:hidden"
          strokeLinejoin="round"
        >
          <path className="fill-pink" d="M6 34 74 6 52 66 34 46z" />
          <path className="fill-pink-soft" d="M74 6 34 46l-4 20 12-12" />
        </svg>
      )}
    </div>
  );
}
