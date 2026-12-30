"use client";

import { useState } from "react";
import { money } from "@/lib/shop/pricing";
import { useShop } from "@/lib/shop/store";
import type { Order } from "@/lib/shop/types";
import { ORDER_HEADS, OrderRows, Table } from "./OrderTables";
import { Empty, Loading } from "./ui";

const FILTERS: Record<string, (order: Order) => boolean> = {
  All: () => true,
  Active: (order) => !["delivered", "cancelled"].includes(order.status),
  Delivered: (order) => order.status === "delivered" && !order.returnRequest,
  Cancelled: (order) => order.status === "cancelled",
  Returns: (order) => !!order.returnRequest,
};

const ADMIN_FILTERS: Record<string, (order: Order) => boolean> = {
  All: () => true,
  New: (order) => order.status === "placed",
  "To ship": (order) => order.status === "confirmed" || order.status === "packed",
  "In transit": (order) => order.status === "shipped" || order.status === "out_for_delivery",
  Returns: (order) => ["requested", "approved", "received"].includes(order.returnRequest?.status ?? ""),
  Refunds: (order) => order.payment.status === "refund_pending",
};

export default function OrderList({ admin = false }: { admin?: boolean }) {
  const shop = useShop();
  const filters = admin ? ADMIN_FILTERS : FILTERS;
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  if (!shop) return <Loading />;
  if (!shop.orders.length) return <Empty title="No orders yet" text="Orders appear here after checkout." />;

  const needle = query.trim().toLowerCase();
  const orders = shop.orders.filter(
    (order) =>
      filters[filter](order) &&
      (!needle || [order.id, order.address.name, ...order.items.map((item) => item.name)].join(" ").toLowerCase().includes(needle))
  );
  // money collected and kept: partial return refunds are deducted
  const revenue = shop.orders.reduce((sum, order) => {
    if (order.payment.status === "paid") return sum + order.totals.total;
    if (order.payment.status === "refunded" && order.returnRequest) return sum + order.totals.total - order.returnRequest.refundAmount;
    return sum;
  }, 0);

  return (
    <section className="dashboard-section section-b-space user-dashboard-section">
      <div className="container">
        {admin ? (
          <div className="counter-section mb-4">
            <div className="row g-3">
              {(
                [
                  ["Total Orders", shop.orders.length, "order"],
                  ["New Orders", shop.orders.filter(ADMIN_FILTERS.New).length, "points"],
                  ["Paid Revenue", money(revenue), "balance"],
                ] as const
              ).map(([label, value, icon]) => (
                <div className="col-md-4" key={label}>
                  <div className="counter-box">
                    <img src={`/assets/images/dashboard/${icon}.png`} alt="" className="img-fluid" />
                    <div>
                      <h3>{value}</h3>
                      <h5>{label}</h5>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
        <div className="card mb-0 dashboard-table mt-0">
          <div className="card-body">
            <div className="top-sec d-flex flex-wrap justify-content-between align-items-center gap-3">
              <h3>{admin ? "Manage Orders" : "My Orders"}</h3>
              <input
                className="form-control w-auto"
                type="search"
                placeholder="Search order or product"
                aria-label="Search orders"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {Object.keys(filters).map((name) => (
                <button
                  type="button"
                  key={name}
                  className={`btn btn-sm ${filter === name ? "btn-solid" : "btn-outline"}`}
                  aria-pressed={filter === name}
                  onClick={() => setFilter(name)}
                >
                  {name} ({shop.orders.filter(filters[name]).length})
                </button>
              ))}
            </div>
            <div className="total-box mt-0">
              <Table heads={ORDER_HEADS}>
                <OrderRows orders={orders} base={admin ? "/admin/orders" : "/orders"} />
              </Table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
