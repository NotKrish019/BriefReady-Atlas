"use client";

import Image from "next/image";
import { useId } from "react";
import logo from "./illustrations/logo.webp";
import brow from "./illustrations/logo-brow.webp";
import pupils from "./illustrations/logo-eyes.webp";

/** Measured on the original drawing. restX and restY are where its pupils sit, from the lens centre. */
const VIEW = { x: 84, y: 98, width: 1084, height: 1084 };
const LENSES = [
  { x: 424, y: 624, r: 180, restX: 107, restY: -27 },
  { x: 855, y: 551, r: 171, restX: 95, restY: -25 },
];

/** Where the eyes wander while nothing happens. null is the pose of the original drawing. */
const WANDER = [null, [-0.9, 0.1], null, [0.1, 0.9], [0.8, 0.5], null, [-0.6, -0.6]] as const;

/** Turns the eyes towards a point on the screen. Close points move them less. */
function look(eyes: HTMLElement, x: number, y: number) {
  const box = eyes.getBoundingClientRect();
  const dx = x - (box.left + box.width / 2);
  const dy = y - (box.top + box.height / 2);
  const distance = Math.max(Math.hypot(dx, dy), 160);
  eyes.style.setProperty("--ex", (dx / distance).toFixed(2));
  eyes.style.setProperty("--ey", (dy / distance).toFixed(2));
}

/** The eyes follow the mouse, a touch, and the field in use. Left alone, they look around. */
function watch(eyes: HTMLElement | null) {
  if (!eyes || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let lastSeen = 0;
  let turn = 0;

  function wander() {
    if (Date.now() - lastSeen < 3000) return;
    const target = WANDER[++turn % WANDER.length];
    if (target) {
      eyes!.style.setProperty("--ex", String(target[0]));
      eyes!.style.setProperty("--ey", String(target[1]));
    } else {
      eyes!.style.removeProperty("--ex");
      eyes!.style.removeProperty("--ey");
    }
  }
  function toPointer(event: PointerEvent) {
    lastSeen = Date.now();
    look(eyes!, event.clientX, event.clientY);
  }
  function toField(event: FocusEvent) {
    if (!(event.target instanceof HTMLElement)) return;
    lastSeen = Date.now();
    const box = event.target.getBoundingClientRect();
    look(eyes!, box.left + box.width / 2, box.top + box.height / 2);
  }

  const timer = window.setInterval(wander, 1900);
  window.addEventListener("pointermove", toPointer, { passive: true });
  window.addEventListener("pointerdown", toPointer, { passive: true });
  window.addEventListener("focusin", toField);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("pointermove", toPointer);
    window.removeEventListener("pointerdown", toPointer);
    window.removeEventListener("focusin", toField);
  };
}

export interface MascotProps {
  /** Sets the size, for example "size-12". */
  className: string;
  /** The eyes read line by line instead of following the pointer. */
  reading?: boolean;
}

/**
 * The logo, brought to life. The pupils and the raised eyebrow are cut from the original picture,
 * so at rest it looks exactly like it. Decorative: the text next to it says what is happening.
 */
export function Mascot({ className, reading = false }: MascotProps) {
  const id = useId();

  return (
    <span ref={reading ? undefined : watch} aria-hidden="true" className={`relative block ${className}`}>
      <Image src={logo} alt="" sizes="9rem" loading="eager" className="size-full" />
      <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} className="absolute inset-0 size-full">
        <image href={brow.src} {...VIEW} className="animate-brow" />
        {LENSES.map(({ x, y, r, restX, restY }, index) => (
          <g key={x} clipPath={`url(#${id}${index})`}>
            <clipPath id={`${id}${index}`}>
              <circle cx={x} cy={y} r={r} />
            </clipPath>
            {reading ? (
              <g className="animate-skim">
                <image href={pupils.src} {...VIEW} transform={`translate(${-restX} ${-restY})`} />
              </g>
            ) : (
              <image
                href={pupils.src}
                {...VIEW}
                className="transition-transform duration-200 ease-out"
                style={{
                  transform: `translate(calc(var(--ex, ${restX / 100}) * 100px - ${restX}px), calc(var(--ey, ${restY / 85}) * 85px - ${restY}px))`,
                }}
              />
            )}
            {/* A glint on the glass. It and the eyelid rest outside the lens, so nothing covers the eyes when animations are off. */}
            <path
              d={`M${x - 40} ${y - 260}h90l-90 520h-90z`}
              className="[transform:translateX(-420px)] animate-glint fill-[#a5e4ff]/80"
            />
            <rect
              x={x - r - 20}
              y={y - r - 20}
              width={r * 2 + 40}
              height={r * 2 + 40}
              strokeWidth="34"
              className="[transform:translateY(-420px)] animate-blink fill-[#fcd53a] stroke-black"
            />
          </g>
        ))}
      </svg>
    </span>
  );
}
