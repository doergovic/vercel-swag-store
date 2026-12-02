import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductDetails from "../../../../components/product-details";
import { ApiError } from "../../../../lib/api/client";
import { getProduct } from "../../../../lib/api/get-product";
import { getProductStock } from "../../../../lib/api/get-product-stock";

type ProductDetailsPageProps = {
  params: Promise<{
    param: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { param: id } = await params;

  const product = await getProduct(id);

  if (product === null) {
    return {
      title: "Product not found",
      robots: {
        index: false,
      },
    };
  }

  const image = product.images[0];

  return {
    title: product.name,
    description: product.description,

    openGraph: {
      title: `${product.name} | Swag Store`,
      description: product.description,
      url: `/products/${encodeURIComponent(product.id)}`,
      ...(image
        ? {
            images: [
              {
                url: image,
                alt: product.name,
              },
            ],
          }
        : {}),
    },
  };
}

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductDetailsPageContent params={params} />
    </Suspense>
  );
}

async function ProductDetailsPageContent({ params }: ProductDetailsPageProps) {
  const { param: id } = await params;

  const product = await getProduct(id);
  if (product === null) {
    notFound();
  }

  const stock = await getProductStock(product.id);

  return <ProductDetails product={product} stock={stock} />;
}

function ProductDetailsSkeleton() {
  return (
    <div role="status" className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8">
      <span className="sr-only">Loading product…</span>

      <div
        aria-hidden="true"
        className="grid gap-10 motion-safe:animate-pulse md:grid-cols-2"
      >
        <div className="aspect-square rounded-lg bg-foreground/5" />

        <div className="space-y-6 py-4">
          <div className="h-10 w-3/4 rounded bg-foreground/5" />
          <div className="h-7 w-24 rounded bg-foreground/5" />
          <div className="h-24 rounded bg-foreground/5" />
          <div className="h-12 rounded bg-foreground/5" />
        </div>
      </div>
    </div>
  );
}
