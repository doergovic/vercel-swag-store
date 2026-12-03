"use server";

import { cookies } from "next/headers";
import type { ApiFailure, ApiResponse } from "../../models/api-response";
import type { Cart, CartView } from "../../models/cart";
import { ApiError } from "../../lib/api/client";
import { addCartItem } from "../../lib/api/cart/add-cart-item";
import { createCart } from "../../lib/api/cart/create-cart";
import { getCart } from "../../lib/api/cart/get-cart";

// Server functions

const CART_COOKIE_NAME = "swag_cart_token";

function toCartView(cart: Cart): CartView {
  // Explicitly construct the public result; do not return the token.
  return {
    items: cart.items,
    totalItems: cart.totalItems,
    subtotal: cart.subtotal,
    currency: cart.currency,
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
  };
}

function cartFailure(error: unknown, message: string): ApiFailure {
  const apiError = error instanceof ApiError ? error : null;

  // Do not log request headers or cart tokens.
  console.error("Cart operation failed:", {
    name: error instanceof Error ? error.name : typeof error,
    code: apiError?.code,
    status: apiError?.status,
  });

  return {
    success: false,
    error: {
      code: apiError?.code ?? "CART_ERROR",
      message,
    },
  };
}

export async function loadCartAction(): Promise<ApiResponse<CartView | null>> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CART_COOKIE_NAME)?.value;

    // Merely browsing the store does not create an empty cart.
    if (!token) {
      return {
        success: true,
        data: null,
      };
    }

    const cart = await getCart(token);

    return {
      success: true,
      data: toCartView(cart),
    };
  } catch (error) {
    return cartFailure(error, "We could not load your cart. Please try again.");
  }
}

export async function addCartItemAction(
  productId: string,
  quantity: number,
): Promise<ApiResponse<CartView>> {
  if (
    typeof productId !== "string" ||
    !productId.trim() ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1
  ) {
    return {
      success: false,
      error: {
        code: "INVALID_INPUT",
        message: "Select a valid product and quantity.",
      },
    };
  }

  try {
    const cookieStore = await cookies();

    let token = cookieStore.get(CART_COOKIE_NAME)?.value;

    if (!token) {
      const createdCart = await createCart();

      if (typeof createdCart.token !== "string" || !createdCart.token) {
        throw new Error("The API returned an invalid cart token.");
      }

      token = createdCart.token;

      cookieStore.set(CART_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });
    }

    const cart = await addCartItem(token, {
      productId: productId.trim(),
      quantity,
    });

    return {
      success: true,
      data: toCartView(cart),
    };
  } catch (error) {
    return cartFailure(
      error,
      "We could not confirm the cart update. Reload the cart before trying again.",
    );
  }
}
