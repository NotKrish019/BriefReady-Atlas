import type { ReactNode } from "react";

export interface StickerCardProps {
  /** An icon or a number, shown in the round sticker. */
  sticker: ReactNode;
  /** Background class for the coloured side, for example "bg-sky". */
  color: string;
  /** A dashed outline means something is still open. */
  dashed?: boolean;
  /** Pushed in, like a held button. The sticker spins once. */
  pressed?: boolean;
  /** Moves when tapped. Only for cards that are one large button. */
  tappable?: boolean;
  children: ReactNode;
}

/** The outlined cartoon card used on every screen. */
export function StickerCard({ sticker, color, dashed, pressed, tappable, children }: StickerCardProps) {
  const border = dashed ? "border-dashed" : "border-solid";
  return (
    <div
      className={`group/card relative flex overflow-hidden has-[textarea:focus]:-translate-y-1 has-[textarea:focus]:shadow-[0_9px_0_var(--foreground)] rounded-card border-[2.5px] border-foreground transition duration-300 ease-spring ${border} ${
        tappable ? "hover:-translate-y-1 hover:shadow-[0_9px_0_var(--foreground)] active:translate-y-[5px] active:shadow-none active:duration-75" : ""
      } ${pressed ? "translate-y-[5px]! bg-background shadow-none!" : "bg-surface shadow-pop"}`}
    >
      <div
        className={`grid w-14 shrink-0 place-items-center border-r-[2.5px] border-foreground transition-colors duration-300 ${border} ${color}`}
      >
        <span
          className={`grid size-10 place-items-center rounded-full border-[2.5px] border-foreground bg-surface text-lg font-extrabold transition-transform duration-500 ease-spring ${
            pressed ? "scale-110 rotate-[360deg]" : "-rotate-6 group-has-[textarea:focus]/card:scale-115 group-has-[textarea:focus]/card:rotate-12"
          }`}
        >
          {sticker}
        </span>
      </div>
      <div className="min-w-0 flex-1 p-4">{children}</div>
    </div>
  );
}
