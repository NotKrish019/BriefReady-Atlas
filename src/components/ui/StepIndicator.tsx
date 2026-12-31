import { Icon } from "./Icon";

export interface StepIndicatorProps {
  /** Step names in order, for example ["Paste", "Commit", "Review"]. */
  steps: readonly string[];
  /** Position of the current step, counting from 0. */
  current: number;
}

/** Shows progress only. Moving between steps belongs to the app flow. */
export function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <nav aria-label="Progress">
      {/* Phones have no room for every name, so they show this line instead. */}
      <p aria-hidden="true" className="rounded-full border-2 border-foreground bg-surface px-3 py-0.5 text-sm font-bold lg:hidden">
        Step {current + 1} of {steps.length}
      </p>
      <ol className="sr-only lg:not-sr-only lg:flex lg:items-center">
        {steps.map((name, index) => {
          const done = index < current;
          const now = index === current;
          return (
            <li key={name} aria-current={now ? "step" : undefined} className="flex items-center">
              {index > 0 && <span aria-hidden="true" className={`h-0.5 w-4 ${index <= current ? "bg-foreground" : "bg-foreground/35"}`} />}
              <span
                className={`flex h-9 items-center gap-1.5 rounded-full border-2 px-3.5 text-[0.9375rem] font-bold transition-colors duration-500 ${
                  now
                    ? "border-foreground bg-foreground text-surface"
                    : done
                      ? "border-foreground bg-surface"
                      : "border-dashed border-foreground/60"
                }`}
              >
                {done && <Icon name="check" className="size-4 animate-stamp" />}
                {name}
                {done && <span className="sr-only"> (done)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
