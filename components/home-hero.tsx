import Link from "next/link";
import type { Product } from "../models/product";
import ProductCard from "./product-card";

type HomeHeroProps = {
  product?: Product;
};

export default function HomeHero({ product }: HomeHeroProps) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-12 sm:px-8 md:grid-cols-2 md:py-16 lg:gap-20"
    >
      <div className="max-w-xl">
        <h1
          id="home-hero-title"
          className="text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-6xl"
        >
          Wear the framework you ship with.
        </h1>

        <p className="mt-6 max-w-md text-base leading-7 text-muted">
          Premium swag for developers who build with Vercel. From tees to tech
          gear, represent the tools you love.
        </p>

        <Link
          href="/search"
          className="mt-7 inline-flex min-h-11 items-center gap-3 rounded-md bg-foreground px-5 py-3 text-sm font-medium text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
        >
          Browse All Products
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
      </div>

      {product && (
        <div className="mx-auto w-full max-w-xs">
          <ProductCard product={product} preloadImage sizes="320px" />
        </div>
      )}
    </section>
  );
}
