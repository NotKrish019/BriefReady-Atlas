import { Icon } from "@/components/ui/Icon";
import { order } from "@/components/ui/motion";
import { Reveal } from "@/components/ui/Reveal";
import type { PointStatus, ReviewPoint } from "@/shared/types";
import { STATUS_LOOK } from "./status-look";

const STATUSES: PointStatus[] = ["confirmed", "unclear", "missing"];

export interface ScoreTilesProps {
  points: ReviewPoint[];
  filter: PointStatus | null;
  onChange: (status: PointStatus) => void;
}

/** Counts each label. Pressing a tile shows only those points, pressing it again shows all. */
export function ScoreTiles({ points, filter, onChange }: ScoreTilesProps) {
  return (
    <div role="group" aria-label="Show only" className="grid grid-cols-3 gap-2.5">
      {STATUSES.map((status, index) => {
        const { word, icon, bold } = STATUS_LOOK[status];
        const pressed = filter === status;
        const count = points.filter((point) => point.status === status).length;
        return (
          <Reveal key={status} className="animate-deal">
            <button
              type="button"
              aria-pressed={pressed}
              onClick={() => onChange(status)}
              className={`relative w-full cursor-pointer rounded-card border-[2.5px] border-foreground px-1 pt-3 pb-2.5 text-center transition duration-300 ease-spring active:translate-y-[5px] active:shadow-none active:duration-75 ${bold} ${
                pressed ? "translate-y-[5px] shadow-none" : "shadow-pop"
              } ${filter && !pressed ? "opacity-60" : ""}`}
            >
              <span
                className={`absolute -top-3 -right-1.5 grid size-8 place-items-center rounded-full border-[2.5px] border-foreground bg-surface transition-transform duration-500 ease-spring ${
                  pressed ? "scale-120 rotate-[372deg]" : "rotate-12"
                }`}
              >
                <Icon name={icon} className="size-4" />
              </span>
              <span style={order(index)} className="block animate-drop text-[2.5rem] leading-none font-extrabold tracking-tight">{count}</span>
              <span className="mt-1 block text-[0.9375rem] leading-tight font-bold">{word}</span>
            </button>
          </Reveal>
        );
      })}
    </div>
  );
}
