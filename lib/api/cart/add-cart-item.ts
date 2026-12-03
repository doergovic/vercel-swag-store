import "server-only";

import type { AddCartItemInput, Cart } from "../../../models/cart";
import { apiRequest } from "../client";

export function addCartItem(
  cartToken: string,
  input: AddCartItemInput,
): Promise<Cart> {
  return apiRequest<Cart>("cart", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-cart-token": cartToken,
    },
    body: JSON.stringify(input),
  });
}
