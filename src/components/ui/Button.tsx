"use client";

import type { ButtonHTMLAttributes } from "react";
import { displayFont } from "./font";
import { buzz } from "./haptics";

const VARIANTS = {
  /** The one main action on a screen. */
  primary: "shine border-foreground bg-foreground text-surface shadow-[0_5px_0_var(--pink)] hover:bg-foreground-soft",
  secondary: "border-foreground bg-surface text-foreground shadow-pop hover:bg-background",
  /** Only for actions that remove the user's work. */
  danger: "border-danger bg-surface text-danger shadow-[0_5px_0_var(--danger)] hover:bg-missing-soft",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
}

export function Button({ variant = "primary", type = "button", className = "", onClick, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      onClick={(event) => {
        buzz("tap");
        onClick?.(event);
      }}
      className={`${displayFont.className} inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-control border-[2.5px] px-6 py-2 text-lg font-bold transition duration-300 ease-spring hover:-translate-y-0.5 active:translate-y-[5px] active:shadow-none active:duration-75 disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}
