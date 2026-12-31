"use client";

import type { ReactNode } from "react";

let observer: IntersectionObserver | undefined;

/** Items that come into view together play one after another. */
function play(entries: IntersectionObserverEntry[]) {
  entries
    .filter((entry) => entry.isIntersecting)
    .forEach(({ target }, index) => {
      (target as HTMLElement).style.setProperty("--i", String(index));
      target.setAttribute("data-shown", "");
      observer?.unobserve(target);
    });
}

function watch(element: HTMLElement | null) {
  if (!element) return;
  observer ??= new IntersectionObserver(play);
  observer.observe(element);
  return () => observer?.unobserve(element);
}

export interface RevealProps {
  as?: "div" | "li";
  /** Include an animate-* class. It waits until this element is on screen. */
  className: string;
  children: ReactNode;
}

/** Holds back its own animation, and every animation inside it, until the user scrolls to it. */
export function Reveal({ as: Tag = "div", className, children }: RevealProps) {
  return (
    <Tag ref={watch} data-reveal="" className={className}>
      {children}
    </Tag>
  );
}
