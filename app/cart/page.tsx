import type { Metadata } from "next";
import Cart from "@/components/shop/Cart";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Cart - Multikart" };

export default function CartPage() {
  return (
    <Page title="Cart" crumbs={[]}>
      <Cart />
    </Page>
  );
}
