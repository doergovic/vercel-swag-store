"use client";

import { use, useEffect } from "react";
import type { ApiResponse } from "../../models/api-response";
import type { CartView } from "../../models/cart";
import { useCart } from "./cart-provider";

type CartButtonProps = {
  initialCartPromise: Promise<ApiResponse<CartView | null>>;
};

export default function CartButton({
  initialCartPromise,
}: Readonly<CartButtonProps>) {
  const {
    cart,
    isOpen,
    isBusy,
    isInitialized,
    error,
    initializeCart,
    openCart,
    refreshCart,
  } = useCart();

  const initialResult = isInitialized ? null : use(initialCartPromise);

  useEffect(() => {
    if (isInitialized) {
      return;
    }

    let active = true;

    void initialCartPromise.then((result) => {
      if (active) {
        initializeCart(result);
      }
    });

    return () => {
      active = false;
    };
  }, [initialCartPromise, isInitialized, initializeCart]);

  const visibleCart = initialResult?.success ? initialResult.data : cart;

  const visibleError =
    initialResult && !initialResult.success
      ? initialResult.error.message
      : error;

  const count = visibleCart?.totalItems ?? 0;
  const isLoading = isInitialized && isBusy && visibleCart === null;
  const hasLoadError = Boolean(visibleError) && visibleCart === null;

  const badge = isLoading
    ? "…"
    : hasLoadError
      ? "!"
      : count > 99
        ? "99+"
        : count;

  const label = isLoading
    ? "Open cart, loading"
    : hasLoadError
      ? "Open cart, unable to load cart"
      : `Open cart, ${count} ${count === 1 ? "item" : "items"}`;

  return (
    <button
      id="header-cart-button"
      type="button"
      aria-label={label}
      aria-haspopup="dialog"
      aria-controls="cart-drawer"
      aria-expanded={isOpen}
      aria-busy={isInitialized && isBusy}
      onClick={() => {
        if (initialResult) {
          initializeCart(initialResult);
        }

        openCart();
        void refreshCart();
      }}
      className="relative inline-flex size-11 items-center justify-center rounded-md hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M3 3h2l2.4 12h11.2l2-8H6" />
        <circle cx="9" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
      </svg>

      <span
        aria-hidden="true"
        className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold text-background"
      >
        {badge}
      </span>
    </button>
  );
}
