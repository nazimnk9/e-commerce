import type { Metadata } from "next";
import Checkout from "@/components/shop/Checkout";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Checkout - Multikart" };

export default function CheckoutPage() {
  return (
    <Page title="Checkout" crumbs={[]}>
      <Checkout />
    </Page>
  );
}
