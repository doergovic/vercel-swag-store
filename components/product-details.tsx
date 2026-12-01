import Image from "next/image";
import Link from "next/link";
import type { Product } from "../models/product";
import type { ProductStock } from "../models/product-stock";
import ProductPurchaseControls from "./product-purchase-controls";

type ProductDetailsProps = {
  product: Product;
  stock: ProductStock;
};

export default function ProductDetails({
  product,
  stock,
}: ProductDetailsProps) {
  const image = product.images[0];

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: product.currency,
  }).format(product.price / 100);

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 sm:py-12">
      <Link
        href="/search"
        className="inline-flex items-center gap-2 rounded-sm text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
      >
        <span aria-hidden="true">←</span>
        Back to products
      </Link>

      <div className="mt-8 grid items-start gap-10 md:grid-cols-2 lg:gap-16">
        <div className="relative aspect-square overflow-hidden rounded-lg">
          {image ? (
            <Image
              src={image}
              alt={product.name}
              fill
              preload
              sizes="(min-width: 1280px) 576px, (min-width: 768px) 50vw, 100vw"
              className="object-contain"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-foreground/5 text-sm text-muted">
              Image unavailable
            </div>
          )}
        </div>

        <div className="md:py-4">
          <p className="text-xs font-medium tracking-wider text-muted uppercase">
            {product.category}
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-5 text-2xl font-medium">{formattedPrice}</p>

          <p className="mt-6 leading-7 whitespace-pre-line text-muted">
            {product.description}
          </p>

          <div className="mt-8 border-t border-border pt-6">
            <ProductPurchaseControls key={product.id} stock={stock} />
          </div>
        </div>
      </div>
    </section>
  );
}
