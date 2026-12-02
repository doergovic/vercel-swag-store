import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Banner from "../../components/banner";
import PromotionBanner from "../../components/promotion-banner";
import HomeHero from "../../components/home-hero";
import FeaturedProducts from "../../components/featured-products";
import { getProducts } from "../../lib/api/get-products";
import { getPromotion } from "../../lib/api/get-promotion";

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
      <Suspense fallback={<HomePageSkeleton />}>
        <HomePageContent />
      </Suspense>
    </>
  );
}

async function HomePageContent() {
  await connection();

  const [featuredProducts, promotion] = await Promise.all([
    getProducts(true),
    getPromotion(),
  ]);

  return (
    <>
      <PromotionBanner promotion={promotion} />
      <HomeHero product={featuredProducts[0]} />
      <FeaturedProducts products={featuredProducts.slice(0, 3)} />
    </>
  );
}

function HomePageSkeleton() {
  return (
    <div role="status" className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8">
      <span className="sr-only">Loading products…</span>

      <div aria-hidden="true" className="space-y-12 motion-safe:animate-pulse">
        <div className="h-80 rounded-md bg-foreground/5" />

        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="aspect-square rounded-md bg-foreground/5"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
