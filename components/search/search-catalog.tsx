"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useTransition,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Category } from "../../models/category";
import SearchCategorySelect from "./search-category-select";
import {
  CategorySelectSkeleton,
  SearchResultsSkeleton,
} from "./search-skeletons";

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 300;

type SearchCatalogProps = {
  categoriesPromise: Promise<Category[]>;
  initialQuery: string;
  initialCategory: string;
  children: ReactNode;
};

export default function SearchCatalog({
  categoriesPromise,
  initialQuery,
  initialCategory,
  children,
}: Readonly<SearchCatalogProps>) {
  const router = useRouter();
  const pathname = usePathname() ?? "/search";

  const [isPending, startTransition] = useTransition();

  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelDebounce = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const syncControls = useCallback(
    (query: string, category: string, force = false) => {
      const input = inputRef.current;

      // Preserve a newer draft while the user is still typing
      if (input && (force || document.activeElement !== input)) {
        input.value = query;
      }

      const select = formRef.current?.elements.namedItem("category");

      if (
        select instanceof HTMLSelectElement &&
        !select.disabled &&
        (force || document.activeElement !== select)
      ) {
        select.value = category;
      }
    },
    [],
  );

  function readCategory(): string {
    const select = formRef.current?.elements.namedItem("category");

    if (select instanceof HTMLSelectElement && !select.disabled) {
      return select.value;
    }

    return initialCategory;
  }

  function navigateSearch(
    rawQuery: string,
    category: string,
    mode: "push" | "replace",
  ) {
    cancelDebounce();

    const query = rawQuery.trim();
    const params = new URLSearchParams(window.location.search);

    if (query) {
      params.set("q", query);
    } else {
      params.delete("q");
    }

    if (category) {
      params.set("category", category);
    } else {
      params.delete("category");
    }

    const search = params.toString();
    const href = search ? `${pathname}?${search}` : pathname;

    startTransition(() => {
      if (mode === "push") {
        router.push(href, { scroll: false });
      } else {
        router.replace(href, { scroll: false });
      }
    });
  }

  function handleInputChange(value: string) {
    cancelDebounce();

    const query = value.trim();

    if (!query) {
      navigateSearch("", readCategory(), "replace");
      return;
    }

    if (query.length < MIN_QUERY_LENGTH) {
      return;
    }

    timerRef.current = setTimeout(() => {
      navigateSearch(query, readCategory(), "replace");
    }, DEBOUNCE_MS);
  }

  useEffect(() => {
    if (!isPending) {
      syncControls(initialQuery, initialCategory);
    }
  }, [
    initialQuery,
    initialCategory,
    categoriesPromise,
    isPending,
    syncControls,
  ]);

  useEffect(() => {
    function handlePopState() {
      cancelDebounce();

      const params = new URLSearchParams(window.location.search);

      syncControls(params.get("q") ?? "", params.get("category") ?? "", true);
    }

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);

      cancelDebounce();
    };
  }, [cancelDebounce, syncControls]);

  return (
    <>
      <form
        ref={formRef}
        role="search"
        action="/search"
        method="GET"
        onSubmit={(event) => {
          event.preventDefault();

          navigateSearch(
            inputRef.current?.value ?? initialQuery,
            readCategory(),
            "push",
          );
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            cancelDebounce();
          }
        }}
        className="mt-8 grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end"
      >
        <div className="min-w-0">
          <label htmlFor="product-search" className="block text-sm font-medium">
            Product name
          </label>

          <input
            ref={inputRef}
            id="product-search"
            name="q"
            type="search"
            defaultValue={initialQuery}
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
              defaultValue={initialCategory}
              onChange={(value) =>
                navigateSearch(
                  inputRef.current?.value ?? initialQuery,
                  value,
                  "push",
                )
              }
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

      {isPending ? <SearchResultsSkeleton /> : children}
    </>
  );
}
