import "server-only";

import type { Cart } from "../../../models/cart";
import { apiRequest } from "../client";

export function removeCartItem(
  cartToken: string,
  itemId: string,
): Promise<Cart> {
  return apiRequest<Cart>(`cart/${encodeURIComponent(itemId)}`, {
    method: "DELETE",
    headers: {
      "x-cart-token": cartToken,
    },
  });
}
