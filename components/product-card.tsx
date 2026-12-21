import Image from "next/image";
import Link from "next/link";
import type { Product } from "../models/product";

type ProductCardProps = {
  product: Product;
  preloadImage?: boolean;
  sizes?: string;
};

export default function ProductCard({
  product,
  preloadImage = false,
  sizes = "(min-width: 1280px) 390px, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw",
}: ProductCardProps) {
  const image = product.images[0];

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: product.currency,
  }).format(product.price / 100);

  return (
    <Link
      href={`/products/${encodeURIComponent(product.id)}`}
      className="group block rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
    >
      <div className="relative aspect-square overflow-hidden rounded-md">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes={sizes}
            loading={preloadImage ? "eager" : "lazy"}
            fetchPriority={preloadImage ? "high" : "auto"}
            className="object-contain transition-transform duration-300 motion-safe:group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-foreground/5 text-sm text-muted">
            Image unavailable
          </div>
        )}
      </div>

      <p className="mt-4 text-sm font-medium leading-5">{product.name}</p>

      <p className="mt-1 text-sm text-muted">{formattedPrice}</p>
    </Link>
  );
}
