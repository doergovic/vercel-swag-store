import type { Product } from "../../models/product";
import { apiRequest } from "./client";
import { cacheLife, cacheTag } from "next/cache";

export async function getProducts(featured = false): Promise<Product[]> {
  "use cache";

  cacheLife("products");
  cacheTag("products");

  return apiRequest<Product[]>("products" + (featured ? "?featured=true" : ""));
}
