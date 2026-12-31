import { brandFont, displayFont } from "./font";
import { Mascot } from "./Mascot";
import { StepIndicator, type StepIndicatorProps } from "./StepIndicator";

/** The name and the progress, on the same sky as the screen under it. */
export function TopBar({ steps, current }: StepIndicatorProps) {
  return (
    <div className={`${displayFont.className} bg-sky px-5 pt-4 pb-3 lg:px-10 lg:pt-5 lg:pb-4`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <h1 className="flex items-center gap-2 text-xl tracking-tight lg:text-2xl">
          <span className="animate-stamp">
            <span className="block animate-bob">
              <Mascot className="size-11 hover:[animation:wiggle_0.7s_ease-in-out] lg:size-13" />
            </span>
          </span>
          <span className={`${brandFont.className} text-2xl font-bold tracking-normal lg:text-[1.75rem]`}>
            Brief<span className="text-foreground">Ready</span>
          </span>
        </h1>
        <StepIndicator steps={steps} current={current} />
      </div>
    </div>
  );
}
