import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductDetails from "../../../../components/product-details";
import { getProduct } from "../../../../lib/api/get-product";
import { getProducts } from "../../../../lib/api/get-products";
import { getProductStock } from "../../../../lib/api/get-product-stock";
import ProductPurchaseControls from "../../../../components/product-purchase-controls";

type ProductDetailsPageProps = {
  params: Promise<{
    param: string;
  }>;
};

export async function generateStaticParams(): Promise<{ param: string }[]> {
  const products = await getProducts();

  return products.map((product) => ({
    param: product.id,
  }));
}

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
}: Readonly<ProductDetailsPageProps>) {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}

async function ProductDetailsContent({
  params,
}: Readonly<ProductDetailsPageProps>) {
  const { param: id } = await params;

  const product = await getProduct(id);

  if (product === null) {
    notFound();
  }

  return (
    <ProductDetails product={product}>
      <Suspense fallback={<PurchaseControlsSkeleton />}>
        <ProductPurchaseSection productId={product.id} />
      </Suspense>
    </ProductDetails>
  );
}

async function ProductPurchaseSection({
  productId,
}: Readonly<{ productId: string }>) {
  const stock = await getProductStock(productId);

  return <ProductPurchaseControls key={productId} stock={stock} />;
}

function PurchaseControlsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading stock availability…</span>

      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-5 w-44 rounded bg-foreground/5" />

        <div className="mt-6 h-4 w-16 rounded bg-foreground/5" />
        <div className="mt-2 h-11 w-24 rounded-md bg-foreground/5" />

        <div className="mt-6 h-12 rounded-md bg-foreground/5" />
      </div>
    </div>
  );
}

function ProductDetailsSkeleton() {
  return (
    <section
      role="status"
      className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-12"
    >
      <span className="sr-only">Loading product information…</span>

      <div
        aria-hidden="true"
        className="grid items-start gap-10 motion-safe:animate-pulse md:grid-cols-2 lg:gap-16"
      >
        <div className="aspect-square rounded-lg bg-foreground/5" />

        <div className="space-y-6 md:py-4">
          <div className="h-4 w-24 rounded bg-foreground/5" />

          <div className="space-y-3">
            <div className="h-9 w-full rounded bg-foreground/5" />
            <div className="h-9 w-2/3 rounded bg-foreground/5" />
          </div>

          <div className="h-7 w-28 rounded bg-foreground/5" />

          <div className="space-y-3">
            <div className="h-4 rounded bg-foreground/5" />
            <div className="h-4 rounded bg-foreground/5" />
            <div className="h-4 w-3/4 rounded bg-foreground/5" />
          </div>
        </div>
      </div>
    </section>
  );
}
