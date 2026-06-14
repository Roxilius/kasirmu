"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <h2 className="text-lg font-semibold">Something went wrong.</h2>
      <button
        type="button"
        onClick={reset}
        className="rounded-md border border-zinc-300 px-4 py-2 text-sm hover:bg-zinc-100"
      >
        Try again
      </button>
    </div>
  );
}
