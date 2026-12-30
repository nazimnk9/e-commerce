"use client";

/* Order status tracker: headline, step timeline with times, return/refund steps and full history. */
import { expectedDelivery, RETURN_LABEL, STATUS_LABEL, STEPS } from "@/lib/shop/orders";
import type { Order, OrderStatus as Status, ReturnStatus } from "@/lib/shop/types";
import { DetailsBox, formatDate } from "./ui";

interface Step {
  label: string;
  icon: string;
  at?: string;
  state: "done" | "current" | "todo" | "failed";
}

const ICONS: Record<Status, string> = {
  pending_payment: "ri-bank-card-line",
  placed: "ri-file-list-3-line",
  confirmed: "ri-checkbox-circle-line",
  packed: "ri-archive-line",
  shipped: "ri-truck-line",
  out_for_delivery: "ri-e-bike-2-line",
  delivered: "ri-home-4-line",
  cancelled: "ri-close-line",
};

const RETURN_ICONS: Record<ReturnStatus, string> = {
  requested: "ri-arrow-go-back-line",
  approved: "ri-thumb-up-line",
  received: "ri-inbox-archive-line",
  refunded: "ri-refund-2-line",
  rejected: "ri-close-line",
};

const timeOf = (order: Order, label: string): string | undefined => [...order.events].reverse().find((event) => event.label === label)?.at;

function orderSteps(order: Order): Step[] {
  if (order.status === "cancelled") {
    const placed = timeOf(order, STATUS_LABEL.placed);
    const reached = STEPS.filter((step) => timeOf(order, STATUS_LABEL[step]));
    return [
      ...(placed ? reached : (["pending_payment"] as Status[])).map(
        (step): Step => ({ label: STATUS_LABEL[step], icon: ICONS[step], at: timeOf(order, STATUS_LABEL[step]), state: "done" })
      ),
      { label: STATUS_LABEL.cancelled, icon: ICONS.cancelled, at: timeOf(order, STATUS_LABEL.cancelled), state: "failed" },
    ];
  }
  const current = STEPS.indexOf(order.status);
  return STEPS.map((step, index) => ({
    label: STATUS_LABEL[step],
    icon: ICONS[step],
    at: timeOf(order, STATUS_LABEL[step]),
    state: index < current || order.status === "delivered" ? "done" : index === current ? "current" : "todo",
  }));
}

function returnSteps(status: ReturnStatus, order: Order): Step[] {
  const flow: ReturnStatus[] = status === "rejected" ? ["requested", "rejected"] : ["requested", "approved", "received", "refunded"];
  const current = flow.indexOf(status);
  return flow.map((step, index) => ({
    label: RETURN_LABEL[step],
    icon: RETURN_ICONS[step],
    at: timeOf(order, RETURN_LABEL[step]),
    state: step === "rejected" ? "failed" : index <= current ? "done" : index === current + 1 ? "current" : "todo",
  }));
}

function Timeline({ steps, label }: { steps: Step[]; label: string }) {
  return (
    <ol className="mk-timeline" aria-label={label}>
      {steps.map((step) => (
        <li key={step.label} className={step.state} aria-current={step.state === "current" ? "step" : undefined}>
          <span className="mk-dot">
            <i className={step.state === "done" ? "ri-check-line" : step.icon}></i>
          </span>
          <div>
            <strong>{step.label}</strong>
            <small>{step.at ? formatDate(step.at, true) : step.state === "current" ? "In progress" : "Pending"}</small>
          </div>
        </li>
      ))}
    </ol>
  );
}

function headline(order: Order): [string, string] {
  switch (order.status) {
    case "pending_payment":
      return ["ri-bank-card-line", "Waiting for your payment to confirm this order."];
    case "cancelled":
      return ["ri-close-circle-line", `This order was cancelled. ${order.cancelReason ?? ""}`];
    case "delivered":
      return ["ri-gift-line", `Delivered on ${formatDate(order.deliveredAt!)}.`];
    default:
      return ["ri-calendar-check-line", `Expected delivery by ${formatDate(expectedDelivery(order))}.`];
  }
}

export default function OrderStatus({ order }: { order: Order }) {
  const [icon, message] = headline(order);
  const request = order.returnRequest;
  return (
    <DetailsBox title="Order status">
      <p className="mk-headline">
        <i className={icon}></i> {message}
      </p>
      {order.status === "pending_payment" ? null : <Timeline steps={orderSteps(order)} label="Delivery progress" />}
      {request ? (
        <>
          <h5 className="mk-subtitle">Return &amp; refund</h5>
          <Timeline steps={returnSteps(request.status, order)} label="Return progress" />
        </>
      ) : null}
      <details className="mk-history-toggle">
        <summary>View full history ({order.events.length})</summary>
        <div className="table-responsive">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Date &amp; time</th>
                <th>Activity</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {[...order.events].reverse().map((event, index) => (
                <tr key={`${event.at}-${index}`}>
                  <td>{formatDate(event.at, true)}</td>
                  <td>{event.label}</td>
                  <td>{event.note ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </DetailsBox>
  );
}
