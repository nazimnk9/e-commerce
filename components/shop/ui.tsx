"use client";

/* Shared pieces built from the theme's own markup and classes. */
import type { ReactNode } from "react";
import { RETURN_LABEL, STATUS_LABEL } from "@/lib/shop/orders";
import { useShop } from "@/lib/shop/store";
import type { Address, Order } from "@/lib/shop/types";

export const formatDate = (value: string | Date, withTime = false): string =>
  new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });

export const addressText = (address: Address): string => [address.line, address.city, address.zip].filter(Boolean).join(" ");

export function Page({ title, crumbs = [], children }: { title: string; crumbs?: [string, string][]; children: ReactNode }) {
  return (
    <main className="theme-page">
      <div className="breadcrumb-section">
        <div className="container">
          <h2>{title}</h2>
          <nav className="theme-breadcrumb">
            <ol className="breadcrumb">
              {[["Home", "/"], ...crumbs].map(([label, href]) => (
                <li className="breadcrumb-item" key={href}>
                  <a href={href}>{label}</a>
                </li>
              ))}
              <li className="breadcrumb-item active">{title}</li>
            </ol>
          </nav>
        </div>
      </div>
      {children}
    </main>
  );
}

export function Empty({ title, text, href = "/shop", cta = "continue shopping" }: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <section className="section-b-space">
      <div className="container text-center">
        <h3 className="mb-2">{title}</h3>
        <p className="mb-3">{text}</p>
        <a href={href} className="btn btn-solid">
          {cta}
        </a>
      </div>
    </section>
  );
}

export const Loading = () => (
  <section className="section-b-space text-center" role="status">
    <div className="spinner-border" />
    <p>Loading…</p>
  </section>
);

/** Resolves an order from the store; without an id it uses the most recent order. */
export function WithOrder({ id, children }: { id?: string; children: (order: Order, orders: Order[]) => ReactNode }) {
  const shop = useShop();
  if (!shop) return <Loading />;
  const order = id ? shop.orders.find((entry) => entry.id === id) : shop.orders[0];
  if (!order) return <Empty title="Order not found" text="Check the order number or place a new order." href="/orders" cta="my orders" />;
  return <>{children(order, shop.orders)}</>;
}

export function StatusBadge({ order }: { order: Order }) {
  const request = order.returnRequest;
  const label = request ? RETURN_LABEL[request.status] : STATUS_LABEL[order.status];
  const tone =
    request?.status === "rejected" || order.status === "cancelled"
      ? "bg-debit"
      : request?.status === "refunded" || (!request && order.status === "delivered")
        ? "bg-credit"
        : "bg-pending";
  return (
    <div className={`badge ${tone} custom-badge rounded-0`}>
      <span>{label}</span>
    </div>
  );
}

export function DetailsBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="summary-details mb-3">
      <div className="details-box h-auto">
        <h3 className="order-title">{title}</h3>
        <div className="tracking-wrapper">{children}</div>
      </div>
    </div>
  );
}
