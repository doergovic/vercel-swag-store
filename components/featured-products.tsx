import Link from "next/link";

import type { Product } from "../models/product";

import ProductCard from "./product-card";

type FeaturedProductsProps = {
  products: Product[];
};

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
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

      {products.length > 0 ? (
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md border border-border p-6 text-sm text-muted">
          Featured products are coming soon.
        </p>
      )}
    </section>
  );
}
