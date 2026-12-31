import { AiUnavailableError } from "./errors";

/** Small checks for AI answers, which are never trusted as they arrive. */
export type Fields = Record<string, unknown>;

export function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export function isOneOf<T extends string>(allowed: readonly T[], value: unknown): value is T {
  return allowed.includes(value as T);
}

/** The list the whole answer depends on. Without it the answer is useless. */
export function listFrom(answer: unknown, field: string): unknown[] {
  const list = isFields(answer) ? answer[field] : undefined;
  if (!Array.isArray(list)) throw new AiUnavailableError("answer had the wrong shape");
  return list;
}

/** Strict mode needs every field to be required and nothing extra. */
export function objectSchema(properties: Fields) {
  return { type: "object", properties, required: Object.keys(properties), additionalProperties: false };
}
