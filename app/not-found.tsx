import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    absolute: "Page not found | Swag Store",
  },
  description: "The requested page could not be found.",
  robots: {
    index: false,
  },
};

export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-5 py-16 sm:px-8"
    >
      <div className="max-w-lg text-center">
        <p className="text-sm font-semibold tracking-widest text-muted">404</p>

        <h1
          id="not-found-title"
          className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Page not found
        </h1>

        <p className="mt-4 leading-7 text-muted">
          The page you requested may have moved, been removed, or never existed.
        </p>

        <div className="mt-8 flex flex-col justify-center sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-foreground px-5 py-3 text-sm font-medium text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
