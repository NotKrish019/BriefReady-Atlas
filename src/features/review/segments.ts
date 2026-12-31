import type { ReviewPoint } from "@/shared/types";

export interface MessagePart {
  text: string;
  start: number;
  /** The points that quote this part. Empty for plain text. */
  pointIds: string[];
}

/**
 * Cuts the client's message wherever a quote starts or ends, so each part can
 * be highlighted. Two points may quote overlapping words.
 */
export function splitMessage(message: string, points: ReviewPoint[]): MessagePart[] {
  const quoted = points.flatMap((point) =>
    point.status !== "missing" && point.quote.source === "request"
      ? [{ id: point.id, start: point.quote.start, end: point.quote.end }]
      : [],
  );
  const cuts = [...new Set([0, message.length, ...quoted.flatMap(({ start, end }) => [start, end])])]
    .filter((cut) => cut >= 0 && cut <= message.length)
    .sort((a, b) => a - b);

  return cuts.slice(0, -1).map((start, index) => {
    const end = cuts[index + 1];
    return {
      text: message.slice(start, end),
      start,
      pointIds: quoted.filter((quote) => quote.start <= start && quote.end >= end).map((quote) => quote.id),
    };
  });
}
