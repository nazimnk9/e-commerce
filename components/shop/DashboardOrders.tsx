"use client";

/*
 * Leaves the dashboard page design untouched and fills its "My Orders" and
 * "Refund History" tables with real orders.
 */
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useShop } from "@/lib/shop/store";
import { OrderRows, RefundRows } from "./OrderTables";

export default function DashboardOrders() {
  const shop = useShop();
  const [bodies, setBodies] = useState<{ orders: HTMLElement; refunds: HTMLElement } | null>(null);

  useEffect(() => {
    const orders = document.querySelector<HTMLElement>("#order-tab-pane tbody");
    const refunds = document.querySelector<HTMLElement>("#refund-tab-pane tbody");
    if (!orders || !refunds) return;
    orders.innerHTML = "";
    refunds.innerHTML = "";
    document.querySelectorAll("#order-tab-pane .product-pagination, #refund-tab-pane .product-pagination").forEach((node) => node.remove());
    setBodies({ orders, refunds });
  }, []);

  if (!shop || !bodies) return null;
  return (
    <>
      {createPortal(<OrderRows orders={shop.orders} base="/orders" dashboard />, bodies.orders)}
      {createPortal(<RefundRows orders={shop.orders} />, bodies.refunds)}
    </>
  );
}
