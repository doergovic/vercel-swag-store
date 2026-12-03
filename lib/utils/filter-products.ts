import type { Product } from "../../models/product";

export function filterProducts(
  products: Product[],
  query: string,
  category: string,
): Product[] {
  const normalizedQuery = query.trim().toLowerCase();

  return products.filter((product) => {
    const matchesName =
      !normalizedQuery || product.name.toLowerCase().includes(normalizedQuery);

    const matchesCategory = !category || product.category === category;

    return matchesName && matchesCategory;
  });
}
