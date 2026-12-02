import type { Product } from "../../models/product";
import { ApiError, apiRequest } from "./client";
import { cacheLife, cacheTag } from "next/cache";

export async function getProduct(id: string): Promise<Product | null> {
  "use cache";

  cacheTag("products", `product-${id}`);

  try {
    const product = await apiRequest<Product>(
      `products/${encodeURIComponent(id)}`,
    );

    cacheLife("products");

    return product;
  } catch (error) {
    if (error instanceof ApiError && error.code === "NOT_FOUND") {
      cacheLife("seconds");

      return null;
    }

    throw error;
  }
}
