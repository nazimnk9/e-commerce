import type { Metadata } from "next";
import OrderDetail from "@/components/shop/OrderDetail";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Order details - Multikart" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Page title="Order details" crumbs={[["My orders", "/orders"]]}>
      <OrderDetail id={id} />
    </Page>
  );
}
