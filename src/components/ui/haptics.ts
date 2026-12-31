const PATTERNS = {
  tap: 10,
  select: 6,
  success: [14, 45, 24],
  error: [30, 40, 30],
};

/** A small vibration. Android browsers support it, Safari on iPhone does nothing. */
export function buzz(pattern: keyof typeof PATTERNS) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate(PATTERNS[pattern]);
  }
}
