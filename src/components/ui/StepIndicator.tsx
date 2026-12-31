"use client";

import { useEffect, useRef } from "react";
import { Icon } from "./Icon";

export interface StepIndicatorProps {
  /** Step names in order, for example ["Paste", "Commit", "Review"]. */
  steps: readonly string[];
  /** Position of the current step, counting from 0. */
  current: number;
}

/** Shows progress only. Moving between steps belongs to the app flow. */
export function StepIndicator({ steps, current }: StepIndicatorProps) {
  const list = useRef<HTMLOListElement>(null);

  // The pill is one element that slides, so it needs the place and width of the current step.
  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const place = () => {
      const step = element.querySelector<HTMLElement>("[aria-current]");
      if (!step) return;
      element.style.setProperty("--pill-x", `${step.offsetLeft}px`);
      element.style.setProperty("--pill-w", `${step.offsetWidth}px`);
    };
    place();
    // The names change width when the font arrives or the window crosses a breakpoint.
    const observer = new ResizeObserver(place);
    observer.observe(element);
    return () => observer.disconnect();
  }, [current]);

  return (
    <nav aria-label="Progress">
      {/* Phones have no room for every name, so they show this line instead. */}
      <p
        aria-hidden="true"
        className="rounded-full border-[2.5px] border-foreground bg-surface px-3 py-0.5 text-sm font-bold shadow-[0_3px_0_var(--foreground)] lg:hidden"
      >
        Step {current + 1} of {steps.length}
      </p>
      <ol
        ref={list}
        className="sr-only lg:not-sr-only lg:relative lg:flex lg:items-center lg:gap-1 lg:rounded-full lg:border-[2.5px] lg:border-foreground lg:bg-surface lg:p-1 lg:shadow-[0_4px_0_var(--foreground)]"
      >
        {steps.map((name, index) => {
          const done = index < current;
          const now = index === current;
          return (
            <li
              key={name}
              aria-current={now ? "step" : undefined}
              className={`relative z-10 flex h-9 items-center gap-1.5 text-[0.9375rem] transition-colors duration-300 ${
                now ? "px-4 font-extrabold" : done ? "px-2 font-bold" : "px-3 font-semibold text-muted"
              }`}
            >
              {done && (
                <span className="grid size-5.5 shrink-0 animate-stamp place-items-center rounded-full border-2 border-foreground bg-confirmed-bold">
                  <Icon name="check" className="size-3.5" />
                </span>
              )}
              <span className={done ? "sr-only xl:not-sr-only" : undefined}>{name}</span>
              {done && <span className="sr-only"> (done)</span>}
            </li>
          );
        })}
        <li
          role="presentation"
          className="absolute top-1 left-0 hidden h-9 w-(--pill-w) translate-x-(--pill-x) rounded-full border-[2.5px] border-foreground bg-pink transition-[translate,width] duration-500 ease-spring lg:block"
        />
      </ol>
    </nav>
  );
}
