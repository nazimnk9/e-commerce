import type { Metadata } from "next";
import Invoice from "@/components/shop/Invoice";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Invoice - Multikart" };

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Page title="Invoice" crumbs={[["My orders", "/orders"]]}>
      <Invoice id={id} />
    </Page>
  );
}
