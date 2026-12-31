"use client";

import { useRef, useState } from "react";
import { buzz } from "@/components/ui/haptics";
import art from "@/components/ui/illustrations/review.webp";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import type { PointStatus, ReviewMode, ReviewPoint } from "@/shared/types";
import { MessageBubble } from "./MessageBubble";
import { PointCard } from "./PointCard";
import { ScoreTiles } from "./ScoreTiles";

export interface ReviewScreenProps {
  message: string;
  /** Say clearly that the AI did not run when this is "rules-only". */
  mode: ReviewMode;
  points: ReviewPoint[];
}

function scrollTo(element: Element | null | undefined) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
}

export function ReviewScreen({ message, mode, points }: ReviewScreenProps) {
  const [filter, setFilter] = useState<PointStatus | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const shown = points.filter((point) => filter === null || point.status === filter);
  const selected = points.find((point) => point.id === selectedId);

  function changeFilter(status: PointStatus) {
    buzz("tap");
    setFilter(status === filter ? null : status);
    setSelectedId(null);
  }

  function select(point: ReviewPoint) {
    buzz("select");
    if (point.id === selectedId) return setSelectedId(null);
    setSelectedId(point.id);
    // Missing points and quotes from the reply have no words in this message.
    if (point.status !== "missing" && point.quote.source === "request") {
      scrollTo(messageRef.current?.querySelector(`[data-points~="${CSS.escape(point.id)}"]`));
    }
  }

  function backToPoint() {
    const button = listRef.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    scrollTo(button?.closest("li"));
    button?.focus({ preventScroll: true });
  }

  return (
    <ScreenFrame
      step="Review"
      title="What your client really said"
      intro="Pick a card to catch the exact words in their message."
      illustration={art}
      icon="search"
    >
      {mode === "rules-only" && (
        <p role="note" className="mb-6 rounded-card border-[2.5px] border-foreground bg-unclear-soft p-4 shadow-pop">
          <strong>The AI review did not run.</strong> These results come from a simple word check, so please
          read the message yourself.
        </p>
      )}
      <div className="grid items-start gap-9 @2xl:grid-cols-2 @2xl:gap-8 @5xl:grid-cols-[25rem_1fr] @5xl:gap-10">
        <div ref={messageRef} className="space-y-9 @2xl:sticky @2xl:top-8">
          <ScoreTiles points={points} filter={filter} onChange={changeFilter} />
          <MessageBubble message={message} points={points} selected={selected} onBack={backToPoint} />
        </div>
        <div>
          <h3 className="sr-only">Points</h3>
          <p role="status" className="sr-only">
            {filter && `Showing ${shown.length} ${filter} of ${points.length} points`}
          </p>
          {shown.length === 0 && <p className="py-6 text-center text-muted">Nothing here.</p>}
          {/* A new key deals the cards again whenever the filter changes. */}
          <ul key={filter} ref={listRef} className="grid items-start gap-4.5 @5xl:grid-cols-2 @5xl:gap-6">
            {shown.map((point) => (
              <PointCard
                key={point.id}
                point={point}
                mode={mode}
                selected={point.id === selectedId}
                onSelect={() => select(point)}
              />
            ))}
          </ul>
        </div>
      </div>
    </ScreenFrame>
  );
}
