import type { Product } from "../../models/product";
import { apiRequest } from "./client";

export function getProducts(featured = false): Promise<Product[]> {
  return apiRequest<Product[]>("products" + (featured && "?featured=true"));
}
