import "server-only";

import Link from "next/link";
import { getProducts } from "../../lib/api/get-products";
import { filterProducts } from "../../lib/utils/filter-products";
import ProductCard from "../product-card";

const RESULT_LIMIT = 5;

type SearchResultsProps = {
  query: string;
  category: string;
};

export default async function SearchResults({
  query,
  category,
}: Readonly<SearchResultsProps>) {
  const products = await getProducts();

  const matchingProducts = filterProducts(products, query, category);

  const hasSearchQuery = query.trim().length > 0;
  const hasFilters = hasSearchQuery || Boolean(category);

  const visibleProducts = hasSearchQuery
    ? matchingProducts.slice(0, RESULT_LIMIT)
    : matchingProducts;

  return (
    <div id="product-search-results" className="mt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">
          {hasFilters ? "Search results" : "Browse products"}
        </h2>

        <p role="status" className="text-sm text-muted">
          Showing {visibleProducts.length} of {matchingProducts.length} products
        </p>
      </div>

      {visibleProducts.length > 0 ? (
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
          {visibleProducts.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-lg border border-border px-6 py-12 text-center">
          <h3 className="text-lg font-medium">No products found</h3>

          <p className="mt-2 text-sm text-muted">
            Try a different product name or category.
          </p>

          <Link
            href="/search"
            className="mt-5 inline-block rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            Clear filters
          </Link>
        </div>
      )}
    </div>
  );
}
