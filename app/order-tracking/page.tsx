import type { Metadata } from "next";
import Tracking from "@/components/shop/Tracking";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Order tracking - Multikart" };

export default async function OrderTrackingPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order = "" } = await searchParams;
  return (
    <Page title="Order tracking">
      <Tracking initialId={order} />
    </Page>
  );
}
