import { use, useMemo } from "react";
import type { Product } from "../../models/product";
import { filterProducts } from "../../lib/utils/filter-products";
import ProductCard from "../product-card";
import ProductGridSkeleton from "../product-grid-skeleton";

const RESULT_LIMIT = 5;

type SearchResultsProps = {
  productsPromise: Promise<Product[]>;
  query: string;
  category: string;
  isSearching: boolean;
  onClearFilters: () => void;
};

export default function SearchResults({
  productsPromise,
  query,
  category,
  isSearching,
  onClearFilters,
}: Readonly<SearchResultsProps>) {
  const products = use(productsPromise);

  const matchingProducts = useMemo(
    () => filterProducts(products, query, category),
    [products, query, category],
  );

  const hasSearchQuery = query.trim().length > 0;
  const hasFilters = hasSearchQuery || Boolean(category);

  // Only a name search is limited to five products.
  const visibleProducts = hasSearchQuery
    ? matchingProducts.slice(0, RESULT_LIMIT)
    : matchingProducts;

  return (
    <div id="product-search-results" aria-busy={isSearching} className="mt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">
          {hasFilters ? "Search results" : "Browse products"}
        </h2>

        <p role="status" className="text-sm text-muted">
          {isSearching
            ? "Searching products…"
            : `Showing ${visibleProducts.length} of ${matchingProducts.length} products`}
        </p>
      </div>

      {isSearching ? (
        <ProductGridSkeleton />
      ) : visibleProducts.length > 0 ? (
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

          <button
            type="button"
            onClick={onClearFilters}
            className="mt-5 rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
