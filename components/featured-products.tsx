import Link from "next/link";
import { ReactNode } from "react";

type FeaturedProductsProps = {
  children: ReactNode;
};

export default function FeaturedProducts({
  children,
}: Readonly<FeaturedProductsProps>) {
  return (
    <section
      aria-labelledby="featured-products-title"
      className="mx-auto w-full max-w-7xl px-5 pt-4 pb-16 sm:px-8 sm:pb-20"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2
          id="featured-products-title"
          className="text-xl font-semibold tracking-tight"
        >
          Featured Products
        </h2>

        <Link
          href="/search"
          aria-label="View all products"
          className="rounded-sm text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          View all
        </Link>
      </div>

      {children}
    </section>
  );
}
