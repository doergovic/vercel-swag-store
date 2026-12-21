"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";

import type { Category } from "../../models/category";
import type { Product } from "../../models/product";

import SearchCategorySelect from "./search-category-select";
import SearchResults from "./search-results";

import {
  CategorySelectSkeleton,
  SearchResultsSkeleton,
} from "./search-skeletons";

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 300;

type SearchCatalogProps = {
  productsPromise: Promise<Product[]>;
  categoriesPromise: Promise<Category[]>;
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
  productsPromise,
  categoriesPromise,
  initialQuery,
  initialCategory,
}: Readonly<SearchCatalogProps>) {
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

  useEffect(() => {
    function handlePopState() {
      cancelDebounce();

      const params = new URLSearchParams(window.location.search);

      const nextQuery = params.get("q") ?? "";
      const nextCategory = params.get("category") ?? "";

      setInput(nextQuery);
      setQuery(nextQuery.trim());
      setCategory(nextCategory.trim());
    }

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [cancelDebounce]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const isSearching = isDebouncing || isPending;

  return (
    <>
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

          <Suspense fallback={<CategorySelectSkeleton />}>
            <SearchCategorySelect
              categoriesPromise={categoriesPromise}
              value={category}
              onChange={(value) => applySearch(input, value)}
            />
          </Suspense>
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

      <Suspense fallback={<SearchResultsSkeleton />}>
        <SearchResults
          productsPromise={productsPromise}
          query={query}
          category={category}
          isSearching={isSearching}
          onClearFilters={clearFilters}
        />
      </Suspense>
    </>
  );
}
