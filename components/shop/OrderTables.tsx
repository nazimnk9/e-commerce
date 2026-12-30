"use client";

/* Rows in the theme dashboard's order and refund tables. */
import { RETURN_LABEL, PAYMENT_LABEL } from "@/lib/shop/orders";
import { money } from "@/lib/shop/pricing";
import type { Order } from "@/lib/shop/types";
import { paymentText } from "./Tracking";
import { formatDate, StatusBadge } from "./ui";

export const ORDER_HEADS = ["Order Number", "Date", "Amount", "Payment Status", "Order Status", "Option"];

/* `dashboard` keeps the column set of the theme's dashboard table (payment method instead of order status). */
export function OrderRows({ orders, base, dashboard = false }: { orders: Order[]; base: string; dashboard?: boolean }) {
  if (!orders.length)
    return (
      <tr>
        <td colSpan={ORDER_HEADS.length}>No orders found.</td>
      </tr>
    );
  return (
    <>
      {orders.map((order) => (
        <tr key={order.id}>
          <td>
            <a className="fw-bolder" href={`${base}/${order.id}`}>
              #{order.id}
            </a>
          </td>
          <td>{formatDate(order.createdAt, true)}</td>
          <td>{money(order.totals.total)}</td>
          <td>
            <div className={`badge ${order.payment.status === "paid" ? "bg-credit" : "bg-pending"} custom-badge rounded-0`}>
              <span>{paymentText(order)}</span>
            </div>
          </td>
          <td>{dashboard ? (order.payment.method === "cod" ? "COD" : PAYMENT_LABEL[order.payment.method]) : <StatusBadge order={order} />}</td>
          <td>
            <a href={`${base}/${order.id}`} aria-label={`View ${order.id}`}>
              <i className="ri-eye-line"></i>
            </a>
          </td>
        </tr>
      ))}
    </>
  );
}

export const hasRefund = (order: Order): boolean =>
  !!order.returnRequest || order.payment.status === "refund_pending" || order.payment.status === "refunded";

export function RefundRows({ orders }: { orders: Order[] }) {
  const rows = orders.filter(hasRefund);
  if (!rows.length)
    return (
      <tr>
        <td colSpan={4}>No refunds yet.</td>
      </tr>
    );
  return (
    <>
      {rows.map((order) => {
        const request = order.returnRequest;
        const status = request ? RETURN_LABEL[request.status] : paymentText(order);
        return (
          <tr key={order.id}>
            <td>
              <a className="fw-bolder" href={`/orders/${order.id}`}>
                #{order.id}
              </a>
            </td>
            <td>
              <div className={request?.status === "rejected" ? "status-rejected" : "badge bg-pending custom-badge rounded-0"}>
                <span>{status}</span>
              </div>
            </td>
            <td className="reason-table">{request?.reason ?? order.cancelReason}</td>
            <td>{formatDate(order.createdAt)}</td>
          </tr>
        );
      })}
    </>
  );
}

export function Table({ heads, children }: { heads: string[]; children: React.ReactNode }) {
  return (
    <div className="wallet-table mt-0">
      <div className="table-responsive">
        <table className="table cart-table order-table">
          <thead>
            <tr className="table-head">
              {heads.map((head) => (
                <th key={head}>{head}</th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}
