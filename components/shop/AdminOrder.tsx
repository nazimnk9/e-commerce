"use client";

import { useState, type FormEvent } from "react";
import {
  advanceOrder,
  canCancel,
  cancelOrder,
  completeRefund,
  nextStatus,
  PAYMENT_LABEL,
  returnActions,
  STATUS_LABEL,
  updateReturn,
} from "@/lib/shop/orders";
import { updateOrder } from "@/lib/shop/store";
import type { Order, ReturnStatus } from "@/lib/shop/types";
import { OrderBody } from "./Tracking";
import { DetailsBox, WithOrder } from "./ui";

const RETURN_BUTTON: Partial<Record<ReturnStatus, string>> = {
  approved: "Approve return",
  rejected: "Reject return",
  received: "Mark item received",
  refunded: "Issue refund",
};

function Actions({ order }: { order: Order }) {
  const [error, setError] = useState("");
  const run = (operation: (current: Order) => Order) => {
    try {
      updateOrder(order.id, operation);
      setError("");
    } catch (problem) {
      setError((problem as Error).message);
    }
  };
  const next = nextStatus(order);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    run((current) =>
      advanceOrder(current, {
        courier: String(data.get("courier") ?? ""),
        trackingNumber: String(data.get("tracking") ?? ""),
      })
    );
  };

  return (
    <DetailsBox title="Actions">
      {next ? (
        <form onSubmit={submit}>
          {next === "shipped" ? (
            <div className="row g-2 mb-3">
              <div className="col-sm-6">
                <input name="courier" className="form-control" placeholder="Courier" aria-label="Courier" required />
              </div>
              <div className="col-sm-6">
                <input name="tracking" className="form-control" placeholder="Tracking number" aria-label="Tracking number" required />
              </div>
            </div>
          ) : null}
          <button type="submit" className="btn btn-solid w-100">
            Mark as {STATUS_LABEL[next].toLowerCase()}
          </button>
        </form>
      ) : null}
      <div className="d-flex flex-wrap gap-2 mt-3">
        {returnActions(order).map((status) => (
          <button type="button" key={status} className="btn btn-outline" onClick={() => run((current) => updateReturn(current, status))}>
            {RETURN_BUTTON[status]}
          </button>
        ))}
        {order.payment.status === "refund_pending" ? (
          <button type="button" className="btn btn-solid" onClick={() => run(completeRefund)}>
            Mark refund completed
          </button>
        ) : null}
        {canCancel(order) ? (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              if (window.confirm(`Cancel order ${order.id}? This cannot be undone.`)) run((current) => cancelOrder(current, "Cancelled by store"));
            }}
          >
            Cancel order
          </button>
        ) : null}
      </div>
      {!next && !returnActions(order).length && !canCancel(order) && order.payment.status !== "refund_pending" ? <p>No action needed.</p> : null}
      {error ? (
        <p className="text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </DetailsBox>
  );
}

export default function AdminOrder({ id }: { id: string }) {
  return (
    <WithOrder id={id}>
      {(order) => (
        <section className="tracking-page section-b-space">
          <div className="container">
            <OrderBody
              order={order}
              actions={
                <a className="btn btn-sm btn-solid" href={`/orders/${order.id}/invoice`}>
                  Invoice
                </a>
              }
            >
              <Actions order={order} />
            </OrderBody>
          </div>
        </section>
      )}
    </WithOrder>
  );
}
