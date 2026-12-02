import { Suspense } from "react";
import type { Metadata } from "next";
import ProductGridSkeleton from "../../../components/product-grid-skeleton";
import SearchCatalog from "../../../components/search-catalog";
import { getCategories } from "../../../lib/api/get-categories";
import { getProducts } from "../../../lib/api/get-products";

const description =
  "Find your next favorite piece of developer swag. Search apparel, accessories, and everyday essentials.";

export const metadata: Metadata = {
  title: "Search",
  description,
  openGraph: {
    title: "Search | Swag Store",
    description,
    url: "/search",
  },
};

type SearchPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    category?: string | string[];
  }>;
};

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <Suspense fallback={<SearchPageSkeleton />}>
      <SearchPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchPageContent({ searchParams }: SearchPageProps) {
  const [params, products, categories] = await Promise.all([
    searchParams,
    getProducts(),
    getCategories(),
  ]);

  const initialQuery = typeof params.q === "string" ? params.q.trim() : "";

  const requestedCategory =
    typeof params.category === "string" ? params.category : "";

  const initialCategory = categories.some(
    (item) => item.slug === requestedCategory,
  )
    ? requestedCategory
    : "";

  return (
    <SearchCatalog
      key={JSON.stringify([initialQuery, initialCategory])}
      products={products}
      categories={categories}
      initialQuery={initialQuery}
      initialCategory={initialCategory}
    />
  );
}

function SearchPageSkeleton() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Search products
      </h1>

      <p role="status" className="mt-3 text-sm text-muted">
        Loading products and categories…
      </p>

      <div className="mt-10">
        <ProductGridSkeleton />
      </div>
    </section>
  );
}
