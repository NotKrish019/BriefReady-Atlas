"use client";

import type { StaticImageData } from "next/image";
import { Fragment, useContext, useId, useRef, type PointerEvent, type ReactNode } from "react";
import { displayFont } from "./font";
import { Icon, type IconName } from "./Icon";
import { Illustration } from "./Illustration";
import { ClientMessage, MessagePeek } from "./MessagePeek";
import { order } from "./motion";

export interface ScreenFrameProps {
  /** Name of the step in the app flow. */
  step: string;
  title: string;
  intro: string;
  illustration: StaticImageData;
  icon: IconName;
  /** The main button. It stays in view at the bottom while the screen scrolls. */
  action?: ReactNode;
  children: ReactNode;
}

/** Laptops with a low window get a shorter sky, so the content still shows without scrolling. */
const LOW_SKY = "[@media(max-height:52rem)]:@4xl:h-76!";
const LOW_HEADER = "[@media(max-height:52rem)]:@4xl:h-68!";
const LOW_TITLE = "[@media(max-height:52rem)]:@4xl:text-[2.85rem]!";

const CLOUD =
  "absolute h-9 w-28 animate-drift rounded-full bg-surface/35 before:absolute before:bottom-full before:left-6 before:h-7 before:w-14 before:rounded-t-full before:bg-surface/35";

/**
 * The sky, the illustration and the white sheet that every screen shares.
 * Narrow: the picture sits on top and the sheet holds the heading and content.
 * Wide (from @4xl): heading on the left of the sky, picture on the right, and only the content is on the sheet.
 */
export function ScreenFrame({ step, title, intro, illustration, icon, action, children }: ScreenFrameProps) {
  const titleId = useId();
  const message = useContext(ClientMessage);
  const sky = useRef<HTMLDivElement>(null);

  /** The picture leans towards the mouse. The styles that use --mx and --my are off for reduced motion. */
  function follow(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    sky.current?.style.setProperty("--mx", (event.clientX / window.innerWidth - 0.5).toFixed(3));
    sky.current?.style.setProperty("--my", (event.clientY / window.innerHeight - 0.5).toFixed(3));
  }

  return (
    <section
      aria-labelledby={titleId}
      onPointerMove={follow}
      className={`${displayFont.className} @container relative overflow-clip bg-sky text-[1.0625rem] font-medium`}
    >
      <div ref={sky} aria-hidden="true" className={`relative h-80 @2xl:h-96 @4xl:h-96 ${LOW_SKY}`}>
        <div className={`${CLOUD} top-24 -left-8 @2xl:left-[8%] @4xl:top-12 @4xl:left-[3%]`} />
        <div className={`${CLOUD} top-44 -right-9 [animation-direction:alternate-reverse] @2xl:right-[9%] @4xl:right-[2%]`} />
        <div className={`${CLOUD} top-16 left-[46%] hidden @4xl:block`} />
        <Illustration image={illustration} />
      </div>

      {/* The shadow paints white below the sheet while it springs up. */}
      <div className="relative -mt-9 animate-rise rounded-t-[50%_3.4rem] bg-surface px-5 pt-14 pb-8 shadow-[0_18rem_0_var(--surface)] @2xl:px-10 @4xl:static @4xl:mt-0 @4xl:animate-none @4xl:rounded-none @4xl:bg-transparent @4xl:p-0 @4xl:shadow-none">
        <header className={`mx-auto mb-6 max-w-md text-center @4xl:absolute @4xl:top-0 @4xl:left-[max(2.5rem,50%-36rem)] @4xl:m-0 @4xl:flex @4xl:h-84 @4xl:w-[44%] @4xl:max-w-xl @4xl:flex-col @4xl:items-start @4xl:justify-center @4xl:text-left ${LOW_HEADER}`}>
          <div className="absolute -top-8 left-1/2 -ml-8 grid size-16 animate-stamp place-items-center rounded-[1.25rem] bg-foreground text-surface shadow-lg [animation-delay:180ms] @4xl:static @4xl:mb-4 @4xl:ml-0 @4xl:size-14">
            <Icon name={icon} className="size-8 @4xl:size-7" />
          </div>
          <p className="mb-2.5 inline-block rounded-full bg-pink-soft px-3 py-0.5 text-sm font-bold text-missing">{step}</p>
          <h2
            id={titleId}
            className={`text-[2.125rem] leading-[1.05] tracking-[-0.03em] text-balance @2xl:text-[2.75rem] @4xl:text-[3.25rem] @6xl:text-[3.75rem] ${LOW_TITLE}`}
          >
            {title.split(" ").map((word, index) => (
              <Fragment key={index}>
                {index > 0 && " "}
                <span style={order(index)} className="inline-block animate-word">{word}</span>
              </Fragment>
            ))}
          </h2>
          <p className="mt-2.5 text-balance text-muted @4xl:mt-3 @4xl:text-lg @4xl:text-foreground">{intro}</p>
        </header>
        <div className="@4xl:relative @4xl:-mt-10 @4xl:animate-rise @4xl:rounded-t-[50%_3.5rem] @4xl:bg-surface @4xl:px-10 @4xl:pt-14 @4xl:pb-10">
          {message && <MessagePeek message={message} />}
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>
      </div>

      {action && (
        <div className="sticky bottom-0 z-10 animate-rise bg-linear-to-b from-surface/0 to-surface to-[1.25rem] px-5 pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] @4xl:px-10">
          <div className="mx-auto max-w-md">{action}</div>
        </div>
      )}
    </section>
  );
}
