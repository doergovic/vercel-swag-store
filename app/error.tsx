"use client";

import Link from "next/link";
import { useEffect, useTransition } from "react";

type StoreErrorProps = {
  error: unknown;
  retry?: unknown;
};

export default function StoreError({
  error,
  retry,
}: Readonly<StoreErrorProps>) {
  const [isPending, startTransition] = useTransition();

  const digest =
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : undefined;

  useEffect(() => {
    console.error("Store page failed:", {
      name: error instanceof Error ? error.name : typeof error,
      digest,
    });
  }, [error, digest]);

  function handleRetry() {
    startTransition(() => {
      if (typeof retry === "function") {
        retry();
      } else {
        window.location.reload();
      }
    });
  }

  return (
    <section
      aria-labelledby="store-error-title"
      className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-5 py-16 sm:px-8"
    >
      <div className="max-w-lg text-center">
        <h1
          id="store-error-title"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Something went wrong
        </h1>

        <p role="alert" className="mt-4 leading-7 text-muted">
          We could not load this page. Please try again.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleRetry}
            disabled={isPending}
            aria-busy={isPending}
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-foreground px-5 py-3 text-sm font-medium text-background transition-opacity enabled:hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground disabled:cursor-wait disabled:opacity-50"
          >
            {isPending ? "Retrying…" : "Try again"}
          </button>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-border px-5 py-3 text-sm font-medium hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            Back to home
          </Link>
        </div>

        {digest && (
          <p className="mt-6 text-xs text-muted">Error reference: {digest}</p>
        )}
      </div>
    </section>
  );
}
