import type { Metadata } from "next";
import HomeHero from "../../components/home-hero";
import FeaturedProducts from "../../components/featured-products";
import ProductGridSkeleton from "../../components/product-grid-skeleton";
import ProductCard from "../../components/product-card";
import Banner from "../../components/banner";
import { getPromotion } from "../../lib/api/get-promotion";
import { getProducts } from "../../lib/api/get-products";
import { connection } from "next/server";
import { cache, Suspense } from "react";

const FEATURED_PRODUCTS_COUNT = 6;

const getFeaturedProducts = cache(async () => {
  const products = await getProducts(true);

  return products.filter((product) => product.featured);
});

const description =
  "Wear the framework you ship with. Shop developer apparel, accessories, and everyday essentials.";

export const metadata: Metadata = {
  title: "Home",
  description,
  openGraph: {
    title: "Home | Swag Store",
    description,
    url: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<PromotionBannerSkeleton />}>
        <HomePromotion />
      </Suspense>

      <HomeHero>
        <Suspense fallback={<HeroProductSkeleton />}>
          <HeroProduct />
        </Suspense>
      </HomeHero>

      <FeaturedProducts>
        <Suspense
          fallback={<ProductGridSkeleton count={FEATURED_PRODUCTS_COUNT} />}
        >
          <FeaturedProductGrid />
        </Suspense>
      </FeaturedProducts>
    </>
  );
}

async function HomePromotion() {
  const promotion = await getPromotion();

  if (!promotion.active) {
    return null;
  }

  const validFrom = Date.parse(promotion.validFrom);
  const validUntil = Date.parse(promotion.validUntil);

  if (!Number.isFinite(validFrom) || !Number.isFinite(validUntil)) {
    return null;
  }

  await connection();

  // eslint-disable-next-line react-hooks/purity -- Intentional server-only clock read at request time.
  const now = Date.now();

  if (now < validFrom || now >= validUntil) {
    return null;
  }

  return (
    <Banner
      message={`${promotion.title} — ${promotion.description}`}
      code={promotion.code}
    />
  );
}

async function HeroProduct() {
  const products = await getFeaturedProducts();
  const product = products[0];

  if (!product) {
    return null;
  }

  return <ProductCard product={product} preloadImage sizes="320px" />;
}

async function FeaturedProductGrid() {
  const products = (await getFeaturedProducts()).slice(
    0,
    FEATURED_PRODUCTS_COUNT,
  );

  if (products.length === 0) {
    return (
      <p className="text-sm text-muted">Featured products are coming soon.</p>
    );
  }

  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

function PromotionBannerSkeleton() {
  return (
    <div role="status" className="h-11 bg-foreground motion-safe:animate-pulse">
      <span className="sr-only">Loading promotion…</span>
    </div>
  );
}

function HeroProductSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading featured product…</span>

      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="aspect-square rounded-md bg-foreground/5" />
        <div className="mt-4 h-4 w-3/4 rounded bg-foreground/5" />
        <div className="mt-2 h-4 w-20 rounded bg-foreground/5" />
      </div>
    </div>
  );
}
