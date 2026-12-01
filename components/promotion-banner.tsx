import { getPromotion } from "../lib/api/api";
import Banner from "./banner";
import type { Promotion } from "../models/promotion";

type PromotionBannerProps = {
  promotion: Promotion;
};

export default async function PromotionBanner({
  promotion,
}: PromotionBannerProps) {
  if (!promotion.active) {
    return null;
  }

  const validFrom = Date.parse(promotion.validFrom);
  const validUntil = Date.parse(promotion.validUntil);

  if (!Number.isFinite(validFrom) || !Number.isFinite(validUntil)) {
    return null;
  }

  const now = Date.now();
  if (now < validFrom || now >= validUntil) {
    return null;
  }

  return (
    <Banner
      message={`${promotion.title} — ${promotion.description}`}
      code={promotion.code}
    />
  );
}
