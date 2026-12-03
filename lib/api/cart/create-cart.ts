import "server-only";

import type { Cart } from "../../../models/cart";
import { apiRequest } from "../client";

export function createCart(): Promise<Cart> {
  return apiRequest<Cart>("cart/create", {
    method: "POST",
  });
}
