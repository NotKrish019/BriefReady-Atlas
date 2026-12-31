"use client";

import { useEffect, useState } from "react";
import { Burst } from "@/components/ui/Burst";
import { brandFont, displayFont } from "@/components/ui/font";
import { buzz } from "@/components/ui/haptics";
import { Icon } from "@/components/ui/Icon";
import { Mascot } from "@/components/ui/Mascot";
import { order } from "@/components/ui/motion";

export interface WelcomeScreenProps {
  /** True when there is already a saved project in this browser. */
  hasSaved: boolean;
  /** Opens Paste for a fresh brief. */
  onStart: () => void;
  /** Returns straight to the saved project step. */
  onContinue: () => void;
}

const BRAND_LETTERS = [
  { char: "B", color: "text-surface" },
  { char: "r", color: "text-surface" },
  { char: "i", color: "text-surface" },
  { char: "e", color: "text-surface" },
  { char: "f", color: "text-surface" },
  { char: "R", color: "text-highlight" },
  { char: "e", color: "text-highlight" },
  { char: "a", color: "text-highlight" },
  { char: "d", color: "text-highlight" },
  { char: "y", color: "text-highlight" },
] as const;

function Wordmark({ className = "", staticText = false }: { className?: string; staticText?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`${brandFont.className} inline-flex items-baseline font-bold tracking-[0.015em] select-none ${className}`}
    >
      {BRAND_LETTERS.map(({ char, color }, index) => (
        <span
          key={`${char}-${index}`}
          style={staticText ? undefined : order(index)}
          className={`brand-stroke inline-block leading-none ${color} ${staticText ? "" : "animate-letter"}`}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

/** Three little pink comic emphasis dashes tucked beside the logo. */
function PinkRays({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 58"
      className={`pointer-events-none animate-pop [animation-delay:280ms] ${className}`}
    >
      <path
        d="M52 24 44 6a5 5 0 0 0-9.3 3.7l8.5 18a4 4 0 0 0 8.8-3.7Z"
        className="fill-pink stroke-foreground stroke-[2.8]"
        strokeLinejoin="round"
      />
      <path
        d="M36 33 20 18a5 5 0 0 0-7.1 7l16.5 15a4 4 0 0 0 6.6-7Z"
        className="fill-pink stroke-foreground stroke-[2.8]"
        strokeLinejoin="round"
      />
      <path
        d="M27 46 8 41a4.5 4.5 0 0 0-2.4 8.7l19.5 4.8a3.8 3.8 0 0 0 1.9-8.5Z"
        className="fill-pink stroke-foreground stroke-[2.8]"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Three crisp tapered yellow comic rays fanning smoothly off the mascot. */
function YellowRays({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      className={`pointer-events-none animate-wiggle ${className}`}
    >
      <path
        d="M18 58 34 10a5.5 5.5 0 0 1 7.2-3.2l12 4.8a5.5 5.5 0 0 1 2.9 7.3L30 63a6 6 0 0 1-12-5Z"
        className="fill-highlight stroke-foreground stroke-[4.2]"
        strokeLinejoin="round"
      />
      <path
        d="M36 74 82 38a5.5 5.5 0 0 1 7.8.9l7.6 10a5.5 5.5 0 0 1-1.3 7.9L45 86a6 6 0 0 1-9-12Z"
        className="fill-highlight stroke-foreground stroke-[4.2]"
        strokeLinejoin="round"
      />
      <path
        d="M46 95 100 84a5.5 5.5 0 0 1 6.5 4.3l2.2 10.6a5.5 5.5 0 0 1-4.8 6.6L48 109a6 6 0 0 1-2-14Z"
        className="fill-highlight stroke-foreground stroke-[4.2]"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Sparkle({ className, index }: { className: string; index: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      style={order(index)}
      className={`pointer-events-none absolute animate-twinkle fill-highlight ${className}`}
    >
      <path d="M12 0 14.8 9.2 24 12l-9.2 2.8L12 24l-2.8-9.2L0 12l9.2-2.8Z" />
    </svg>
  );
}

/** Single unified cloud SVG — zero overlapping transparency seams. */
function Cloud({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 76"
      className={`pointer-events-none absolute animate-drift fill-surface opacity-40 ${className}`}
    >
      <path d="M36 72h108a30 30 0 0 0 4-59.7A38 38 0 0 0 77 16 28 28 0 0 0 36 32a20 20 0 0 0 0 40Z" />
    </svg>
  );
}

/** Smooth single Bezier curve framing the left white panel on laptops. */
function LeftBlob() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 900 900"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-y-0 left-0 hidden h-full w-[57%] lg:block"
    >
      <path
        d="M0 0h470c135 0 250 68 308 188 58 122 86 244 74 374-12 132-88 242-206 296-78 36-168 42-276 42H0Z"
        className="fill-surface"
      />
    </svg>
  );
}

/** Soft white cloud puff along the bottom-right corner on laptops. */
function CornerCloud() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 150"
      preserveAspectRatio="none"
      className="pointer-events-none absolute right-0 bottom-0 hidden h-24 w-[38%] lg:block xl:h-28"
    >
      <path
        d="M0 150c48-56 126-66 196-30 56-68 172-78 246-24 56-42 120-38 158-16v70Z"
        className="fill-surface"
      />
    </svg>
  );
}

/** Crisp bold arrow icon matching the thick cartoon strokes. */
function ArrowRight() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0 fill-none stroke-current" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Bold yellow comic pill button with thick black outline and hard drop shadow. */
const YELLOW_CTA =
  "shine inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-[3.5px] border-foreground bg-highlight px-9 py-3.5 text-xl font-extrabold tracking-tight text-foreground shadow-[0_6px_0_var(--foreground)] transition duration-200 ease-spring hover:-translate-y-0.5 active:translate-y-[6px] active:shadow-none active:duration-75 lg:min-h-[3.85rem] lg:w-auto lg:min-w-[16rem] lg:text-[1.4rem]";

export function WelcomeScreen({ hasSaved, onStart, onContinue }: WelcomeScreenProps) {
  const [stage, setStage] = useState<"splash" | "lifting" | "ready">("splash");
  const [pops, setPops] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const immediate = window.setTimeout(() => setStage("ready"), 0);
      return () => window.clearTimeout(immediate);
    }
    const liftTimer = window.setTimeout(() => setStage("lifting"), 680);
    const doneTimer = window.setTimeout(() => setStage("ready"), 1340);
    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  function skipSplash() {
    if (stage === "splash") setStage("lifting");
  }

  function bounceMascot() {
    buzz("tap");
    setPops((count) => count + 1);
  }

  return (
    <div className={`${displayFont.className} relative flex min-h-dvh w-full flex-col overflow-hidden bg-sky`}>
      {/* Quick seamless launch curtain (tap to skip) */}
      {stage !== "ready" && (
        <div
          onClick={skipSplash}
          role="presentation"
          className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-sky px-6 ${
            stage === "lifting" ? "pointer-events-none animate-curtain" : ""
          }`}
        >
          <Cloud className="top-[18%] -left-6 w-36" />
          <Cloud className="bottom-[22%] -right-8 w-40 [animation-direction:alternate-reverse] [animation-duration:18s]" />

          <div className="relative flex flex-col items-center">
            <Sparkle className="-top-6 -left-8 size-6" index={0} />
            <Sparkle className="top-4 -right-9 size-5" index={1} />
            <div className="animate-pop">
              <div className="animate-bob">
                <Mascot reading className="size-32 sm:size-36" />
              </div>
            </div>
            <Wordmark className="mt-4 text-5xl sm:text-6xl" />
            <div aria-hidden="true" className="mt-6 h-2.5 w-36 overflow-hidden rounded-full bg-foreground/15">
              <div className="h-full origin-left animate-splash-bar rounded-full bg-foreground" />
            </div>
            <span role="status" className="sr-only">
              Loading BriefReady
            </span>
          </div>
        </div>
      )}

      {/* Smooth organic white panel + corner cloud puff on laptop */}
      <LeftBlob />
      <CornerCloud />

      {/* Seamless drifting clouds */}
      <Cloud className="top-10 right-[26%] hidden w-40 lg:block [animation-duration:21s]" />
      <Cloud className="bottom-28 right-[5%] hidden w-36 lg:block [animation-direction:alternate-reverse] [animation-duration:23s]" />
      <Cloud className="bottom-20 left-[54%] hidden w-28 lg:block [animation-duration:24s]" />
      <Cloud className="top-10 -left-6 w-28 lg:hidden" />
      <Cloud className="top-20 -right-8 w-32 lg:hidden [animation-direction:alternate-reverse]" />

      {/* Main layout: stacked 1-viewport on phone, crisp split on laptop */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-16 lg:py-8 xl:px-20">
        {/* Mascot stage — top on phone, giant centerpiece on right on laptop */}
        <div className="relative flex flex-1 flex-col items-center justify-center px-6 pt-8 pb-4 lg:order-2 lg:w-[44%] lg:flex-none lg:p-0">
          <div className="relative flex items-center justify-center">
            <Sparkle className="top-4 -left-6 size-6 lg:top-8 lg:-left-14 lg:size-9" index={0} />
            <Sparkle className="bottom-10 -right-4 size-5 lg:bottom-14 lg:-right-8 lg:size-8" index={1} />
            <YellowRays className="absolute -top-4 -right-8 size-16 sm:-top-5 sm:-right-12 sm:size-20 lg:-top-9 lg:-right-16 lg:size-30" />

            {/* Soft tapered ground ellipse shadow */}
            <svg
              aria-hidden="true"
              viewBox="0 0 260 28"
              className="pointer-events-none absolute -bottom-1 w-36 lg:-bottom-2 lg:w-64"
            >
              <ellipse cx="130" cy="14" rx="115" ry="11" className="fill-foreground/15" />
            </svg>

            <button
              type="button"
              aria-label="Tap the BriefReady mascot"
              onClick={bounceMascot}
              className="relative z-10 cursor-pointer rounded-full transition-transform duration-300 ease-spring hover:scale-105 active:scale-90 focus-visible:outline-offset-8"
            >
              <span key={pops} className="block animate-pop">
                <span className="block animate-float">
                  <Mascot className="size-44 sm:size-52 lg:size-84 xl:size-[25rem]" />
                </span>
              </span>
              {pops > 0 && <Burst key={`burst-${pops}`} />}
            </button>
          </div>
        </div>

        {/* Copy block: smooth curved sheet on phone, sitting cleanly in LeftBlob on laptop */}
        <section className="relative animate-rise rounded-t-[50%_42px] bg-surface px-6 pt-9 pb-[max(2rem,env(safe-area-inset-bottom))] text-center shadow-[0_140px_0_var(--surface)] sm:px-10 lg:order-1 lg:w-[50%] lg:animate-none lg:rounded-none lg:bg-transparent lg:p-0 lg:text-left lg:shadow-none">
          {/* Brand wordmark with pink comic dashes */}
          <div className="relative inline-block">
            <PinkRays className="absolute -top-5 -left-8 size-9 sm:-top-6 sm:-left-10 sm:size-11 lg:-top-8 lg:-left-12 lg:size-13" />
            <Wordmark staticText={stage === "splash"} className="text-[2.75rem] sm:text-5xl lg:text-[4.25rem] xl:text-[4.75rem]" />
          </div>

          <h1 className="mt-4 m-0 text-[2.2rem] leading-[1.06] font-extrabold tracking-[-0.032em] text-foreground sm:text-5xl lg:mt-6 lg:text-[3.5rem] xl:text-[4rem]">
            Know what your
            <br />
            client{" "}
            <span className="relative isolate inline-block whitespace-nowrap">
              <span
                aria-hidden="true"
                className="absolute -inset-x-3 inset-y-[0.02em] -z-10 origin-left animate-splash-bar rounded-full bg-highlight [animation-delay:320ms] [animation-duration:0.55s]"
              />
              actually said.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-[1rem] leading-snug font-medium text-foreground/85 sm:text-lg lg:mx-0 lg:mt-5 lg:max-w-lg lg:text-[1.22rem]">
            Spot what&apos;s confirmed, unclear and missing — and catch your own blind spots before you start
            work.
          </p>

          {/* Bold yellow rounded pill CTA */}
          <div className="mx-auto mt-7 flex w-full max-w-xs flex-col items-center gap-3 sm:max-w-sm lg:mx-0 lg:mt-8 lg:max-w-none lg:flex-row lg:items-center lg:gap-5">
            {hasSaved ? (
              <>
                <button
                  type="button"
                  className={YELLOW_CTA}
                  onClick={() => {
                    buzz("success");
                    onContinue();
                  }}
                >
                  Continue brief
                  <ArrowRight />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    buzz("tap");
                    onStart();
                  }}
                  className="min-h-11 cursor-pointer text-[0.98rem] font-extrabold text-foreground underline decoration-2 underline-offset-4 transition-opacity hover:opacity-70"
                >
                  Start a new one
                </button>
              </>
            ) : (
              <button
                type="button"
                className={YELLOW_CTA}
                onClick={() => {
                  buzz("success");
                  onStart();
                }}
              >
                Get started
                <ArrowRight />
              </button>
            )}
          </div>

          <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-foreground/75 sm:text-sm lg:mt-5 lg:justify-start">
            <Icon name="lock" className="size-4 shrink-0" />
            No account needed · Stays in your browser
          </p>
        </section>
      </div>
    </div>
  );
}
