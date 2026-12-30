import type { Metadata } from "next";
import { CancelForm } from "@/components/shop/OrderForms";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Cancel order - Multikart" };

export default async function CancelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Page title="Cancel order" crumbs={[["My orders", "/orders"]]}>
      <CancelForm id={id} />
    </Page>
  );
}
