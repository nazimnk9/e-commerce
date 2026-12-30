import type { Metadata } from "next";
import OrderList from "@/components/shop/OrderList";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Manage orders - Multikart" };

export default function AdminOrdersPage() {
  return (
    <Page title="Manage orders" crumbs={[]}>
      <OrderList admin />
    </Page>
  );
}
