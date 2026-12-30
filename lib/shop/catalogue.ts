import { products, slugify } from "@/lib/data";

export interface CatalogueItem {
  productId: number;
  name: string;
  image: string;
  href: string;
  price: number;
  oldPrice?: number;
}

/* The demo items shown on the theme's original cart page, plus the store products. */
export const catalogue: CatalogueItem[] = [
  { productId: 101, name: "Orange Coords Set", image: "/assets/images/fashion-1/product/17.jpg", href: "/product-page-accordian", price: 1500 },
  { productId: 102, name: "Tan Cargo Shorts", image: "/assets/images/fashion-1/product/18.jpg", href: "/product-page-accordian", price: 996, oldPrice: 1200 },
  { productId: 103, name: "Gym Coords Set (Brown)", image: "/assets/images/product-details/product/17.jpg", href: "/product-page-accordian", price: 2000 },
  ...products.map((product) => ({
    productId: product.id,
    name: product.name,
    image: product.image,
    href: `/product/${slugify(product.name)}`,
    price: Math.round(product.price * 100),
  })),
];

export const findItem = (productId: number): CatalogueItem | undefined => catalogue.find((item) => item.productId === productId);
