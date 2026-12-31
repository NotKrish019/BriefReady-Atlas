import "server-only";
import { notBuilt } from "@/shared/not-built";

/**
 * Hide phone numbers and emails before any AI call. The result must be the
 * same length as the input, so quote positions still fit the original text.
 */
export function maskPrivateDetails(_text: string): string {
  return notBuilt("Anika", "maskPrivateDetails");
}
