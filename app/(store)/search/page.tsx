import { Suspense } from "react";
import type { Metadata } from "next";
import SearchCatalog from "../../../components/search/search-catalog";
import { SearchBootstrapSkeleton } from "../../../components/search/search-skeletons";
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

export default function SearchPage({
  searchParams,
}: Readonly<SearchPageProps>) {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Search products
      </h1>

      <p className="mt-3 text-sm leading-6 text-muted">
        Find your next favorite piece of developer swag.
      </p>

      <Suspense fallback={<SearchBootstrapSkeleton />}>
        <SearchPageContent searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function SearchPageContent({ searchParams }: Readonly<SearchPageProps>) {
  // Only URL parameters are awaited here.
  const params = await searchParams;

  const initialQuery = typeof params.q === "string" ? params.q.trim() : "";

  const initialCategory =
    typeof params.category === "string" ? params.category.trim() : "";

  // Start both requests without awaiting them.
  const productsPromise = getProducts();
  const categoriesPromise = getCategories();

  return (
    <SearchCatalog
      key={JSON.stringify([initialQuery, initialCategory])}
      initialQuery={initialQuery}
      initialCategory={initialCategory}
      productsPromise={productsPromise}
      categoriesPromise={categoriesPromise}
    />
  );
}
