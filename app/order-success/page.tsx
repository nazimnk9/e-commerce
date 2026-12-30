import type { Metadata } from "next";
import Success from "@/components/shop/Success";

export const metadata: Metadata = { title: "Order success - Multikart" };

export default async function OrderSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order = "" } = await searchParams;
  return (
    <main className="theme-page">
      <Success id={order} />
    </main>
  );
}
