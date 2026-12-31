import type { ApiError } from "@/shared/types";

// Owner: Anika. Request and response types are in src/shared/types.ts.
export async function POST() {
  const body: ApiError = { error: "Not built yet" };
  return Response.json(body, { status: 501 });
}
