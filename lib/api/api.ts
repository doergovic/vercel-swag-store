import type { Product } from "../../models/product";
import type { Promotion } from "../../models/promotion";
import { apiRequest } from "./client";

export function getProducts(featured = false): Promise<Product[]> {
  return apiRequest<Product[]>("products" + (featured ? "?featured=true" : ""));
}

export function getPromotion(): Promise<Promotion> {
  return apiRequest<Promotion>("promotions");
}
