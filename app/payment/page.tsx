import type { Metadata } from "next";
import Payment from "@/components/shop/Payment";
import { Page } from "@/components/shop/ui";

export const metadata: Metadata = { title: "Payment - Multikart" };

export default async function PaymentPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order = "" } = await searchParams;
  return (
    <Page title="Payment">
      <Payment id={order} />
    </Page>
  );
}
