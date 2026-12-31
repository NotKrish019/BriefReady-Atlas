import { Icon } from "@/components/ui/Icon";
import { order } from "@/components/ui/motion";
import { Reveal } from "@/components/ui/Reveal";
import { SpeechBubble } from "@/components/ui/SpeechBubble";
import { StickerTitle } from "@/components/ui/StickerTitle";
import type { ReviewPoint } from "@/shared/types";
import { splitMessage } from "./segments";

export interface MessageBubbleProps {
  message: string;
  points: ReviewPoint[];
  selected: ReviewPoint | undefined;
  /** Returns to the selected card. Phones need it because the cards are further down. */
  onBack: () => void;
}

/** The client's message, unchanged, with every quoted part under a highlighter. */
export function MessageBubble({ message, points, selected, onBack }: MessageBubbleProps) {
  const parts = splitMessage(message, points);
  const isFound = selected !== undefined && parts.some((part) => part.pointIds.includes(selected.id));
  return (
    <Reveal className="origin-bottom-left animate-bubble">
      <SpeechBubble title={<StickerTitle color="bg-pink">Their message</StickerTitle>}>
        <p
          className={`font-client text-[1.1875rem] leading-[1.65] wrap-anywhere whitespace-pre-line transition-colors duration-300 ${
            isFound ? "text-muted" : ""
          }`}
        >
          {parts.map(({ text, start, pointIds }, index) => {
            if (pointIds.length === 0) return <span key={start}>{text}</span>;
            const isSelected = isFound && pointIds.includes(selected.id);
            return (
              <mark
                key={start}
                data-points={pointIds.join(" ")}
                style={order(index)}
                className={`marker scroll-my-40 rounded-xs decoration-3 underline-offset-4 ${
                  isSelected ? "animate-spot text-foreground underline" : "animate-sweep"
                }`}
              >
                {text}
              </mark>
            );
          })}
        </p>
      </SpeechBubble>
      {isFound && (
        <button
          type="button"
          onClick={onBack}
          className="mx-auto mt-4 flex min-h-11 animate-stamp cursor-pointer items-center gap-2 rounded-full border-[2.5px] border-foreground bg-surface px-4 font-bold shadow-[0_3px_0_var(--foreground)] active:translate-y-[3px] active:shadow-none @2xl:hidden"
        >
          <Icon name="down" className="size-4.5" />
          Back to {selected.label}
        </button>
      )}
    </Reveal>
  );
}
