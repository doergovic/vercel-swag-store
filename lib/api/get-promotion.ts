import type { Promotion } from "../../models/promotion";
import { apiRequest } from "./client";
import { cacheLife } from "next/cache";

export async function getPromotion(): Promise<Promotion> {
  "use cache";

  cacheLife("promotions");

  return apiRequest<Promotion>("promotions");
}
