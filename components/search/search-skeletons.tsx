import ProductGridSkeleton from "../product-grid-skeleton";

export function CategorySelectSkeleton() {
  return (
    <select
      id="product-category"
      name="category"
      disabled
      aria-label="Loading categories"
      className="mt-2 h-12 w-full rounded-md border border-border bg-background px-3 text-sm text-muted"
    >
      <option>Loading categories…</option>
    </select>
  );
}

export function SearchResultsSkeleton() {
  return (
    <div id="product-search-results" role="status" className="mt-10">
      <span className="sr-only">Loading products…</span>

      <div
        aria-hidden="true"
        className="mb-6 h-7 w-40 rounded bg-foreground/5 motion-safe:animate-pulse"
      />

      <ProductGridSkeleton />
    </div>
  );
}

export function SearchBootstrapSkeleton() {
  return (
    <div>
      <span role="status" className="sr-only">
        Preparing search…
      </span>

      <div
        aria-hidden="true"
        className="mt-8 grid gap-4 motion-safe:animate-pulse sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end"
      >
        <div>
          <div className="h-4 w-28 rounded bg-foreground/5" />
          <div className="mt-2 h-12 rounded-md bg-foreground/5" />
        </div>

        <div>
          <div className="h-4 w-20 rounded bg-foreground/5" />
          <div className="mt-2 h-12 rounded-md bg-foreground/5" />
        </div>

        <div className="h-12 w-28 rounded-md bg-foreground/5" />
      </div>

      <SearchResultsSkeleton />
    </div>
  );
}
