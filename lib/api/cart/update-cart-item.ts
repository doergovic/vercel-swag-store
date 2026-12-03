import "server-only";

import type { Cart } from "../../../models/cart";
import { apiRequest } from "../client";

export function updateCartItem(
  cartToken: string,
  itemId: string,
  quantity: number,
): Promise<Cart> {
  return apiRequest<Cart>(`cart/${encodeURIComponent(itemId)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "x-cart-token": cartToken,
    },
    body: JSON.stringify({ quantity }),
  });
}
