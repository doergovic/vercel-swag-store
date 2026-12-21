"use client";

import Image from "next/image";
import type { CartItem } from "../../models/cart";
import { formatPrice } from "../../lib/utils/format-price";
import { useCart } from "./cart-provider";

type CartLineItemProps = {
  item: CartItem;
  currency: string;
};

export default function CartLineItem({
  item,
  currency,
}: Readonly<CartLineItemProps>) {
  const { isBusy, isOptimistic, updateItem, removeItem } = useCart();
  const itemId = item.productId;
  const image = item.product.images[0];
  const canDecrease = item.quantity > 1;
  const canIncrease = Number.isSafeInteger(item.quantity + 1);

  return (
    <li className="flex gap-4 py-5 first:pt-0">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-md border border-border">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="80px"
            className="object-contain"
          />
        ) : (
          <div className="size-full bg-foreground/5" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-medium leading-5">{item.product.name}</h3>

        <p className="mt-2 text-xs text-muted">
          Unit price: {formatPrice(item.product.price, item.product.currency)}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label={`Quantity for ${item.product.name}`}
            className="inline-flex items-center rounded-md border border-border"
          >
            <button
              type="button"
              disabled={isBusy || !canDecrease}
              aria-label={`Decrease quantity of ${item.product.name}`}
              onClick={() => void updateItem(itemId, item.quantity - 1)}
              className="inline-flex size-9 items-center justify-center rounded-l-md hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              −
            </button>

            <span
              aria-live="polite"
              className="min-w-10 text-center text-sm tabular-nums"
            >
              {item.quantity}
            </span>

            <button
              type="button"
              disabled={isBusy || !canIncrease}
              aria-label={`Increase quantity of ${item.product.name}`}
              onClick={() => void updateItem(itemId, item.quantity + 1)}
              className="inline-flex size-9 items-center justify-center rounded-r-md hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={isBusy}
            aria-label={`Remove ${item.product.name} from cart`}
            onClick={() => {
              document.getElementById("cart-drawer-title")?.focus();
              void removeItem(itemId);
            }}
            className="rounded-sm text-xs text-muted underline underline-offset-4 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            Remove
          </button>
        </div>

        <p className="mt-3 text-sm font-medium">
          Line total:{" "}
          {isOptimistic ? "Updating…" : formatPrice(item.lineTotal, currency)}
        </p>
      </div>
    </li>
  );
}
