import { ClientQuote } from "@/components/ui/ClientQuote";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { StatusLabel } from "@/components/ui/StatusLabel";
import { StickerCard } from "@/components/ui/StickerCard";
import type { ReviewMode, ReviewPoint } from "@/shared/types";
import { STATUS_LOOK } from "./status-look";

export interface PointCardProps {
  point: ReviewPoint;
  /** The word check can miss unusual wording, so "rules-only" never says that the client did not say it. */
  mode: ReviewMode;
  selected: boolean;
  onSelect: () => void;
}

export function PointCard({ point, mode, selected, onSelect }: PointCardProps) {
  const { icon, bold } = STATUS_LOOK[point.status];
  return (
    <Reveal as="li" className="animate-deal scroll-my-6">
      <StickerCard
        sticker={<Icon name={icon} className="size-5" />}
        color={bold}
        dashed={point.status === "missing"}
        pressed={selected}
        tappable
      >
        <div className="space-y-1.5">
          <StatusLabel status={point.status} />
          <h4 className="text-xl leading-tight font-extrabold tracking-tight">
            {/* The ::after makes the whole card one large tap target. */}
            <button
              type="button"
              aria-pressed={selected}
              onClick={onSelect}
              className="cursor-pointer text-left after:absolute after:inset-0"
            >
              {point.label}
            </button>
          </h4>
          {point.status === "confirmed" &&
            point.statement.trim().toLowerCase() !== point.label.trim().toLowerCase() && (
              <p>{point.statement}</p>
            )}
          {point.status === "unclear" && <p>{point.reason}</p>}
          {point.status === "missing" ? (
            <p role="status">
              {selected ? (
                <strong className="block animate-shake">
                  {mode === "ai" ? "Not in their message. Ask before you assume." : "Please check the message yourself."}
                </strong>
              ) : mode === "ai" ? (
                "The client did not say."
              ) : (
                "We couldn't find this in the message."
              )}
            </p>
          ) : (
            <ClientQuote quote={point.quote} />
          )}
        </div>
      </StickerCard>
    </Reveal>
  );
}
