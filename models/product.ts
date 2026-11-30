export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  createdAt: string;
  currency: string;
  price: number;
  featured: boolean;
  images: string[];
  slug: string;
  tags: string[];
}
