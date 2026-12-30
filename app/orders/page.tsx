import type { Metadata } from "next";
import OrderList from "@/components/shop/OrderList";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "My orders - Multikart" };

export default function OrdersPage() {
  return (
    <Page title="My orders" crumbs={[]}>
      <OrderList />
    </Page>
  );
}
