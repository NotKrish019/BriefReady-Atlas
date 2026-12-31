import { Icon } from "./Icon";
import { Mascot } from "./Mascot";
import { order } from "./motion";

const LINES = ["w-full", "w-4/5", "w-11/12", "w-3/5"];

/** Shown while the AI works. It does not pretend to know how far along it is. */
export function ReadingCard({ text }: { text: string }) {
  return (
    <div className="relative mt-20 animate-bubble rounded-card border-[2.5px] border-foreground bg-surface p-6 pt-14 shadow-pop">
      <div className="absolute inset-x-0 -top-20 mx-auto w-fit animate-float">
        <Mascot reading className="size-32" />
      </div>
      <div aria-hidden="true" className="relative mx-auto max-w-64 space-y-4 py-2">
        {LINES.map((width, index) => (
          <div key={width} className={`h-4 rounded-sm bg-line ${width}`}>
            <div style={order(index)} className="marker size-full animate-reading rounded-sm" />
          </div>
        ))}
        <span className="absolute -top-2 left-0 grid size-14 animate-scan place-items-center rounded-full border-[2.5px] border-foreground bg-pink">
          <Icon name="search" className="size-7" />
        </span>
      </div>
      <p role="status" className="mt-5 text-center text-lg font-bold">{text}</p>
    </div>
  );
}
