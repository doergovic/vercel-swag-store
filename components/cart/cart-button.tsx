"use client";

import { useCart } from "./cart-provider";

export default function CartButton() {
  const { cart, isOpen, isBusy, openCart, refreshCart } = useCart();
  const count = cart?.totalItems ?? 0;

  function btnLabel() {
    return isBusy && !cart ? "…" : count > 99 ? "99+" : count;
  }

  function handleClick() {
    openCart();
    void refreshCart();
  }

  return (
    <button
      id="header-cart-button"
      type="button"
      aria-label={`Open cart, ${count} items`}
      aria-haspopup="dialog"
      aria-controls="cart-drawer"
      aria-expanded={isOpen}
      aria-busy={isBusy}
      onClick={handleClick}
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
      >
        <path d="M3 3h2l2.4 12h11.2l2-8H6" />
        <circle cx="9" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
      </svg>

      <span
        aria-hidden="true"
        className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-semibold text-background"
      >
        {btnLabel()}
      </span>
    </button>
  );
}
