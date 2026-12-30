"use client";

import { canCancel, canReturn, returnDeadline } from "@/lib/shop/orders";
import { addToCart } from "@/lib/shop/store";
import type { Order } from "@/lib/shop/types";
import { OrderBody } from "./Tracking";
import { formatDate, WithOrder } from "./ui";

const reorder = (order: Order) => {
  order.items.forEach((item) => addToCart(item.productId, item.qty));
  window.location.assign("/cart");
};

export default function OrderDetail({ id }: { id: string }) {
  return (
    <WithOrder id={id}>
      {(order) => {
        const base = `/orders/${order.id}`;
        const deadline = returnDeadline(order);
        const link = (href: string, label: string) => (
          <a className="btn btn-sm btn-solid" href={href}>
            {label}
          </a>
        );
        return (
          <section className="tracking-page section-b-space">
            <div className="container">
              <OrderBody
                order={order}
                actions={
                  <>
                    {order.status === "pending_payment" ? link(`/payment?order=${order.id}`, "Pay now") : link(`/order-tracking?order=${order.id}`, "Track order")}
                    {link(`${base}/invoice`, "Invoice")}
                    <button type="button" className="btn btn-sm btn-solid" onClick={() => reorder(order)}>
                      Order again
                    </button>
                    {order.status === "delivered" ? link(`${base}/review`, "Write a review") : null}
                    {canReturn(order) ? link(`${base}/return`, "Return items") : null}
                    {canCancel(order) ? link(`${base}/cancel`, "Cancel order") : null}
                  </>
                }
              >
                {canReturn(order) && deadline ? <p>Return window closes on {formatDate(deadline)}.</p> : null}
              </OrderBody>
            </div>
          </section>
        );
      }}
    </WithOrder>
  );
}
