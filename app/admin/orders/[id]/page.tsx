import type { Metadata } from "next";
import AdminOrder from "@/components/shop/AdminOrder";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Manage order - Multikart" };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Page title="Manage order" crumbs={[["Manage orders", "/admin/orders"]]}>
      <AdminOrder id={id} />
    </Page>
  );
}
