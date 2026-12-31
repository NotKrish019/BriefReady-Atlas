import type { ReactNode } from "react";

/** A small tilted heading that looks like a label stuck on the page. */
export function StickerTitle({ color, className = "", children }: { color: string; className?: string; children: ReactNode }) {
  return (
    <h3
      className={`w-fit -rotate-3 rounded-xl border-[2.5px] border-foreground px-3.5 py-1 shadow-[0_3px_0_var(--foreground)] ${color} ${className}`}
    >
      {children}
    </h3>
  );
}
