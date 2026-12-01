import type { Metadata } from "next";
import type { Product } from "../models/product";
import type { ProductStock } from "../models/product-stock";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductPurchaseControls from "./product-purchase-controls";
import ProductDetails from "../../../../components/product-details";
import { ApiError } from "../../../../lib/api/client";
import { getProduct, getProductStock } from "../../../../lib/api/api";

type ProductDetailsPageProps = {
  params: Promise<{
    param: string;
  }>;
};

async function getProductOrNotFound(id: string) {
  try {
    return await getProduct(id);
  } catch (error) {
    if (error instanceof ApiError && error.code === "NOT_FOUND") {
      notFound();
    }

    throw error;
  }
}

export async function generateMetadata({
  params,
}: ProductDetailsPageProps): Promise<Metadata> {
  const { param: id } = await params;
  const product = await getProductOrNotFound(id);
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

  const product = await getProductOrNotFound(id);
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
