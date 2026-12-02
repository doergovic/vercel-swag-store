import type { Product } from "../../models/product";
import type { Promotion } from "../../models/promotion";
import type { ProductStock } from "../../models/product-stock";
import type { Category } from "../../models/category";
import { apiRequest } from "./client";
import { cacheLife, cacheTag } from "next/cache";

export async function getProducts(featured = false): Promise<Product[]> {
  "use cache";

  cacheLife("products");
  cacheTag("products");

  return apiRequest<Product[]>("products" + (featured ? "?featured=true" : ""));
}

export async function getPromotion(): Promise<Promotion> {
  "use cache";

  cacheLife("promotions");

  return apiRequest<Promotion>("promotions");
}

export function getProductStock(id: string): Promise<ProductStock> {
  return apiRequest<ProductStock>(`products/${encodeURIComponent(id)}/stock`);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";

  cacheLife("categories");

  return apiRequest<Category[]>("categories");
}

export async function getProduct(id: string): Promise<Product> {
  "use cache";

  cacheLife("products");
  cacheTag("products", `product-${id}`);

  return apiRequest<Product>(`products/${encodeURIComponent(id)}`);
}
