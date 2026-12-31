import type { CSSProperties } from "react";

/** Position in a list, for animations that play one item after another. */
export function order(index: number): CSSProperties {
  return { "--i": index } as CSSProperties;
}
