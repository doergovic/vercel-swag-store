import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section
      aria-labelledby="product-not-found-title"
      className="mx-auto flex min-h-[60vh] w-full max-w-7xl items-center justify-center px-5 py-16 sm:px-8"
    >
      <div className="max-w-lg text-center">
        <p className="text-sm font-semibold tracking-widest text-muted">404</p>

        <h1
          id="product-not-found-title"
          className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Product not found
        </h1>

        <p className="mt-4 leading-7 text-muted">
          We cannot find the product you requested. It may have been removed, or
          the link may be incorrect.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/search"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-foreground px-5 py-3 text-sm font-medium text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            Browse products
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-border px-5 py-3 text-sm font-medium transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
