import "server-only";

import type { Cart } from "../../../models/cart";
import { apiRequest } from "../client";

export function getCart(cartToken: string): Promise<Cart> {
  return apiRequest<Cart>("cart", {
    method: "GET",
    headers: {
      "x-cart-token": cartToken,
    },
  });
}
