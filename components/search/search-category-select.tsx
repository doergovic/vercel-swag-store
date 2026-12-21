import { use } from "react";
import type { Category } from "../../models/category";

type SearchCategorySelectProps = {
  categoriesPromise: Promise<Category[]>;
  value: string;
  onChange: (value: string) => void;
};

export default function SearchCategorySelect({
  categoriesPromise,
  value,
  onChange,
}: Readonly<SearchCategorySelectProps>) {
  const categories = use(categoriesPromise);

  const hasUnknownCategory =
    Boolean(value) && !categories.some((category) => category.slug === value);

  return (
    <select
      id="product-category"
      name="category"
      value={value}
      onChange={(event) => onChange(event.currentTarget.value)}
      className="mt-2 h-12 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <option value="">All categories</option>

      {hasUnknownCategory && <option value={value}>Unknown category</option>}

      {categories.map((category) => (
        <option key={category.slug} value={category.slug}>
          {category.name} ({category.productCount})
        </option>
      ))}
    </select>
  );
}
