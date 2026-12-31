"use client";

import { Button } from "@/components/ui/Button";

/** If a screen crashes, the saved project may be the cause, so offer to remove it. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  function startOver() {
    try {
      window.localStorage.removeItem("briefready:v1");
    } catch {
      // Storage is blocked, so there is nothing saved to remove.
    }
    window.location.reload();
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p role="alert">This screen could not be shown.</p>
      <Button onClick={() => retry()}>Try again</Button>
      <Button variant="secondary" onClick={startOver}>
        Delete the saved project and start over
      </Button>
    </main>
  );
}
