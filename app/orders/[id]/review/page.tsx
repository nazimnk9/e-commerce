import type { Metadata } from "next";
import { ReviewForm } from "@/components/shop/OrderForms";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Review items - Multikart" };

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Page title="Review items" crumbs={[["My orders", "/orders"]]}>
      <ReviewForm id={id} />
    </Page>
  );
}
