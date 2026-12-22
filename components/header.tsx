import Link from "next/link";
import { Suspense } from "react";
import CartButtonLoader from "./cart/cart-button-loader";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <Link
          href="/"
          aria-label="Swag Store home"
          className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          <svg
            width="22"
            height="20"
            viewBox="0 0 24 21"
            fill="currentColor"
            aria-hidden="true"
            focusable="false"
            className="shrink-0"
          >
            <path d="M12 0L24 21H0L12 0Z" />
          </svg>

          <span>Swag Store</span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            href="/search"
            aria-label="Search products"
            className="inline-flex size-11 items-center justify-center rounded-md hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
          </Link>

          <Suspense fallback={<CartButtonSkeleton />}>
            <CartButtonLoader />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}

function CartButtonSkeleton() {
  return (
    <span
      role="status"
      className="relative inline-flex size-11 items-center justify-center"
    >
      <span className="sr-only">Loading cart…</span>

      <span
        aria-hidden="true"
        className="size-5 rounded bg-foreground/10 motion-safe:animate-pulse"
      />

      <span
        aria-hidden="true"
        className="absolute top-0 right-0 size-4 rounded-full bg-foreground/20 motion-safe:animate-pulse"
      />
    </span>
  );
}
