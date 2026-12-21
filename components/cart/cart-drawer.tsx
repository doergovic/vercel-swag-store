"use client";

import { useEffect, useRef } from "react";
import { formatPrice } from "../../lib/utils/format-price";
import { useCart } from "./cart-provider";
import CartLineItem from "./cart-line-item";

export default function CartDrawer() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { cart, isOpen, isBusy, isOptimistic, error, closeCart, refreshCart } =
    useCart();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const hasItems = Boolean(cart?.items.length);

  return (
    <dialog
      ref={dialogRef}
      id="cart-drawer"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md border-l border-border p-0 text-foreground shadow-xl backdrop:bg-black/40"
      onClose={() => {
        closeCart();

        requestAnimationFrame(() => {
          if (document.activeElement === document.body) {
            document.getElementById("header-cart-button")?.focus();
          }
        });
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) {
          return;
        }

        const bounds = event.currentTarget.getBoundingClientRect();

        const clickedOutside =
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom;

        if (clickedOutside) {
          closeCart();
        }
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center justify-between border-b border-border p-5">
          <h2
            id="cart-drawer-title"
            tabIndex={-1}
            className="text-lg font-semibold"
          >
            Your cart
            {cart ? ` (${cart.totalItems})` : ""}
          </h2>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="inline-flex size-10 items-center justify-center rounded-md hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-foreground"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div aria-busy={isBusy} className="min-h-0 flex-1 overflow-y-auto p-5">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <p>{error}</p>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => void refreshCart()}
                className="mt-2 font-medium underline underline-offset-4 disabled:opacity-50"
              >
                Reload cart
              </button>
            </div>
          )}

          {cart && hasItems ? (
            <ul className="divide-y divide-border">
              {cart.items.map((item) => (
                <CartLineItem
                  key={item.productId}
                  item={item}
                  currency={cart.currency}
                />
              ))}
            </ul>
          ) : (
            !error &&
            (cart !== null || !isBusy) && (
              <div className="py-16 text-center">
                <h3 className="text-lg font-medium">Your cart is empty</h3>

                <p className="mt-2 text-sm text-muted">
                  Add something you love to get started.
                </p>

                <button
                  type="button"
                  onClick={closeCart}
                  className="mt-6 rounded-md bg-foreground px-5 py-3 text-sm font-medium text-background"
                >
                  Continue shopping
                </button>
              </div>
            )
          )}
        </div>

        {cart && hasItems && (
          <div className="shrink-0 border-t border-border p-5">
            <div className="flex items-center justify-between font-semibold">
              <span>Subtotal</span>
              <span>
                {isOptimistic
                  ? "Updating…"
                  : formatPrice(cart.subtotal, cart.currency)}
              </span>
            </div>

            <button
              type="button"
              onClick={closeCart}
              className="mt-5 min-h-11 w-full rounded-md border border-border px-5 py-3 text-sm font-medium hover:bg-foreground/5"
            >
              Continue shopping
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
