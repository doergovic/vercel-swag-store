import type { Category } from "../../models/category";
import { apiRequest } from "./client";
import { cacheLife } from "next/cache";

export async function getCategories(): Promise<Category[]> {
  "use cache";

  cacheLife("categories");

  return apiRequest<Category[]>("categories");
}
