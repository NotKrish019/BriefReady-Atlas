import type { CSSProperties } from "react";

const COLORS = ["bg-pink", "bg-sky", "bg-highlight", "bg-confirmed-bold", "bg-unclear-bold"];
const COUNT = 18;

/** A fan of paper pieces for a finished step. Give it a new key to play it again. */
export function Burst() {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 z-10 motion-reduce:hidden">
      {Array.from({ length: COUNT }, (_, index) => {
        const angle = Math.PI * (1.08 + (0.84 * index) / (COUNT - 1));
        const reach = 7 + (index % 3) * 2.2;
        const style = {
          "--x": `${(Math.cos(angle) * reach).toFixed(2)}rem`,
          "--y": `${(Math.sin(angle) * reach).toFixed(2)}rem`,
          "--turn": `${index % 2 ? 420 : -380}deg`,
        } as CSSProperties;
        return (
          <span
            key={index}
            style={style}
            className={`absolute animate-burst border-2 border-foreground ${COLORS[index % COLORS.length]} ${
              index % 3 === 0 ? "size-3 rounded-full" : "h-2.5 w-4 rounded-sm"
            }`}
          />
        );
      })}
    </span>
  );
}
