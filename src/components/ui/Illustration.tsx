"use client";

import Image, { type StaticImageData } from "next/image";
import type { MouseEvent } from "react";
import { buzz } from "./haptics";
import { order } from "./motion";

const STARS = ["top-9 left-[9%] size-7", "top-16 right-[11%] size-9", "bottom-24 left-[15%] size-5"];

/** Decoration only. Tapping it makes it jump, and nothing depends on that. */
export function Illustration({ image }: { image: StaticImageData }) {
  function jump(event: MouseEvent<HTMLElement>) {
    buzz("tap");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.currentTarget.animate(
      [
        { transform: "none" },
        { transform: "scale(1.12, 0.84) translateY(8%)", offset: 0.18 },
        { transform: "scale(0.93, 1.1) translateY(-13%) rotate(-4deg)", offset: 0.45 },
        { transform: "scale(1.07, 0.92) translateY(3%) rotate(2deg)", offset: 0.72 },
        { transform: "none" },
      ],
      { duration: 750, easing: "ease-out" },
    );
  }

  return (
    <div className="absolute inset-x-0 top-0 bottom-0 transition-[translate] duration-500 ease-out motion-safe:[translate:calc(var(--mx,0)*26px)_calc(var(--my,0)*18px)] @4xl:right-[max(2.5rem,50%-36rem)] @4xl:left-[50%]">
      {STARS.map((place, index) => (
        <svg key={place} viewBox="0 0 24 24" style={order(index)} className={`absolute animate-twinkle ${place}`}>
          <path
            className="fill-highlight stroke-foreground stroke-2"
            strokeLinejoin="round"
            d="M12 1.5 14.8 9.2 22.5 12l-7.7 2.8L12 22.5l-2.8-7.7L1.5 12l7.7-2.8z"
          />
        </svg>
      ))}
      <div className="absolute inset-x-5 top-7 bottom-15 sink @4xl:inset-x-0 @4xl:top-2 @4xl:bottom-16">
        <div className="size-full animate-pop">
          <div className="size-full origin-bottom" onClick={jump}>
            <Image
              src={image}
              alt=""
              loading="eager"
              sizes="(min-width: 56rem) 34rem, 24rem"
              className="size-full animate-float object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
