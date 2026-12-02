import type { ProductStock } from "../../models/product-stock";
import { apiRequest } from "./client";

export function getProductStock(id: string): Promise<ProductStock> {
  return apiRequest<ProductStock>(`products/${encodeURIComponent(id)}/stock`);
}
