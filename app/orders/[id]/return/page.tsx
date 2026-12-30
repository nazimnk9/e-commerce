import type { Metadata } from "next";
import { ReturnForm } from "@/components/shop/OrderForms";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Return items - Multikart" };

export default async function ReturnPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Page title="Return items" crumbs={[["My orders", "/orders"]]}>
      <ReturnForm id={id} />
    </Page>
  );
}
