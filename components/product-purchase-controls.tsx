"use client";

import { useId, useState } from "react";
import { useCart } from "./cart/cart-provider";
import type { ProductStock } from "../models/product-stock";

type ProductPurchaseControlsProps = {
  stock: ProductStock;
};

export default function ProductPurchaseControls({
  stock,
}: Readonly<ProductPurchaseControlsProps>) {
  const quantityId = useId();
  const [quantity, setQuantity] = useState(1);
  const { addItem, isBusy } = useCart();

  const availableQuantity = stock.inStock
    ? Math.max(0, Math.floor(stock.stock))
    : 0;

  const isAvailable = availableQuantity > 0;

  const selectedQuantity = isAvailable
    ? Math.min(Math.max(quantity, 1), availableQuantity)
    : 0;

  const stockText = !isAvailable
    ? "Out of stock"
    : stock.lowStock
      ? `Only ${availableQuantity} left in stock`
      : `In stock — ${availableQuantity} available`;

  const stockColor = !isAvailable
    ? "text-red-700"
    : stock.lowStock
      ? "text-amber-700"
      : "text-emerald-700";

  function updateQuantity(value: number) {
    const nextQuantity = Number.isFinite(value) ? Math.trunc(value) : 1;

    setQuantity(
      Math.min(Math.max(nextQuantity, 1), Math.max(availableQuantity, 1)),
    );
  }

  return (
    <div>
      <p
        role="status"
        className={`flex items-center gap-2 text-sm font-medium ${stockColor}`}
      >
        <span aria-hidden="true" className="size-2 rounded-full bg-current" />

        {stockText}
      </p>

      <div className="mt-6">
        <label htmlFor={quantityId} className="block text-sm font-medium">
          Quantity
        </label>

        <input
          id={quantityId}
          name="quantity"
          type="number"
          inputMode="numeric"
          min={isAvailable ? 1 : 0}
          max={availableQuantity}
          step={1}
          value={selectedQuantity}
          disabled={!isAvailable || isBusy}
          onChange={(event) =>
            updateQuantity(event.currentTarget.valueAsNumber)
          }
          className="mt-2 h-11 w-24 rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <button
        type="button"
        disabled={!isAvailable || isBusy}
        onClick={() => void addItem(stock.productId, selectedQuantity)}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-md bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity enabled:hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:opacity-40"
      >
        {isBusy ? "Please wait…" : "Add to Cart"}
      </button>
    </div>
  );
}
