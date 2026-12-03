"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import type { Category } from "../models/category";
import type { Product } from "../models/product";
import { filterProducts } from "../lib/utils/filter-products";
import ProductCard from "./product-card";
import ProductGridSkeleton from "./product-grid-skeleton";

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 300;
const RESULT_LIMIT = 5;

type SearchCatalogProps = {
  products: Product[];
  categories: Category[];
  initialQuery: string;
  initialCategory: string;
};

function updateSearchUrl(query: string, category: string) {
  const url = new URL(window.location.href);

  if (query) {
    url.searchParams.set("q", query);
  } else {
    url.searchParams.delete("q");
  }

  if (category) {
    url.searchParams.set("category", category);
  } else {
    url.searchParams.delete("category");
  }

  window.history.replaceState(
    null,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

export default function SearchCatalog({
  products,
  categories,
  initialQuery,
  initialCategory,
}: SearchCatalogProps) {
  const [input, setInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);

  const [isDebouncing, setIsDebouncing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelDebounce = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setIsDebouncing(false);
  }, []);

  function applySearch(nextQuery: string, nextCategory: string) {
    cancelDebounce();

    const normalizedQuery = nextQuery.trim();

    setCategory(nextCategory);
    updateSearchUrl(normalizedQuery, nextCategory);

    startTransition(() => {
      setQuery(normalizedQuery);
    });
  }

  function handleInputChange(value: string) {
    setInput(value);
    cancelDebounce();

    const nextQuery = value.trim();

    // Clearing the input immediately restores the default results
    // within the currently selected category.
    if (!nextQuery) {
      setQuery("");
      updateSearchUrl("", category);
      return;
    }

    if (nextQuery.length < MIN_QUERY_LENGTH) {
      return;
    }

    setIsDebouncing(true);

    timerRef.current = setTimeout(() => {
      applySearch(nextQuery, category);
    }, DEBOUNCE_MS);
  }

  function clearFilters() {
    cancelDebounce();
    setInput("");
    setQuery("");
    setCategory("");
    updateSearchUrl("", "");
  }

  // Restore controls and results when browser history changes.
  useEffect(() => {
    function handlePopState() {
      cancelDebounce();

      const params = new URLSearchParams(window.location.search);

      const nextQuery = params.get("q") ?? "";
      const requestedCategory = params.get("category") ?? "";

      const nextCategory = categories.some(
        (item) => item.slug === requestedCategory,
      )
        ? requestedCategory
        : "";

      setInput(nextQuery);
      setQuery(nextQuery.trim());
      setCategory(nextCategory);
    }

    window.addEventListener("popstate", handlePopState);

    return () => window.removeEventListener("popstate", handlePopState);
  }, [categories, cancelDebounce]);

  // Prevent a pending search from running after leaving the page.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const matchingProducts = useMemo(
    () => filterProducts(products, query, category),
    [products, query, category],
  );

  const hasSearchQuery = query.trim().length > 0;
  const hasFilters = hasSearchQuery || Boolean(category);

  const visibleProducts = hasSearchQuery
    ? matchingProducts.slice(0, RESULT_LIMIT)
    : matchingProducts;

  const isSearching = isDebouncing || isPending;

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Search products
      </h1>

      <p className="mt-3 text-sm leading-6 text-muted">
        Find your next favorite piece of developer swag.
      </p>

      <form
        role="search"
        action="/search"
        method="GET"
        onSubmit={(event) => {
          event.preventDefault();
          applySearch(input, category);
        }}
        className="mt-8 grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end"
      >
        <div className="min-w-0">
          <label htmlFor="product-search" className="block text-sm font-medium">
            Product name
          </label>

          <input
            id="product-search"
            name="q"
            type="search"
            value={input}
            onChange={(event) => handleInputChange(event.currentTarget.value)}
            placeholder="Search by product name…"
            aria-describedby="product-search-help"
            aria-controls="product-search-results"
            className="mt-2 h-12 w-full rounded-md border border-border bg-background px-4 text-sm placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          />
        </div>

        <div>
          <label
            htmlFor="product-category"
            className="block text-sm font-medium"
          >
            Category
          </label>

          <select
            id="product-category"
            name="category"
            value={category}
            onChange={(event) => applySearch(input, event.currentTarget.value)}
            className="mt-2 h-12 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <option value="">All categories</option>

            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center rounded-md bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          Search
        </button>
      </form>

      <p id="product-search-help" className="mt-3 text-xs leading-5 text-muted">
        Automatic search starts after {MIN_QUERY_LENGTH} characters. You can
        also press Enter or select Search.
      </p>

      <div
        id="product-search-results"
        aria-busy={isSearching}
        className="mt-10"
      >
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
              onClick={clearFilters}
              className="mt-5 rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
