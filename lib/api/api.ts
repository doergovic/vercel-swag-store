import type { Product } from "../../models/product";
import type { Promotion } from "../../models/promotion";
import type { ProductStock } from "../../models/product-stock";
import { apiRequest } from "./client";
import { cache } from "react";

export function getProducts(featured = false): Promise<Product[]> {
  return apiRequest<Product[]>("products" + (featured ? "?featured=true" : ""));
}

export function getPromotion(): Promise<Promotion> {
  return apiRequest<Promotion>("promotions");
}

export function getProductStock(id: string): Promise<ProductStock> {
  return apiRequest<ProductStock>(`products/${encodeURIComponent(id)}/stock`);
}

export const getProduct = cache((id: string): Promise<Product> =>
  apiRequest<Product>(`products/${encodeURIComponent(id)}`),
);
