"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { money } from "@/lib/shop/pricing";
import {
  addReview,
  canCancel,
  cancelOrder,
  CANCEL_REASONS,
  canReturn,
  refundFor,
  requestReturn,
  RETURN_REASONS,
  RETURN_WINDOW_DAYS,
} from "@/lib/shop/orders";
import { updateOrder } from "@/lib/shop/store";
import type { Order, OrderItem } from "@/lib/shop/types";
import { DetailsBox, Empty, WithOrder } from "./ui";

const Shell = ({ children }: { children: ReactNode }) => (
  <section className="tracking-page section-b-space">
    <div className="container">{children}</div>
  </section>
);

function Items({ items, action }: { items: OrderItem[]; action?: (item: OrderItem) => ReactNode }) {
  return (
    <div className="table-responsive">
      <table className="table tacking-table">
        <tbody>
          {items.map((item) => (
            <tr key={item.productId}>
              <td className="product-image">
                <img src={item.image} className="img-fluid" alt="" />
              </td>
              <td>
                <h6>{item.name}</h6>
              </td>
              <td>
                <h6>
                  {money(item.price)} × {item.qty}
                </h6>
              </td>
              {action ? <td>{action(item)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReasonSelect({ reasons }: { reasons: string[] }) {
  return (
    <>
      <label className="form-label" htmlFor="reason">
        Reason
      </label>
      <select id="reason" name="reason" className="form-select mb-3" required defaultValue="">
        <option value="" disabled>
          Select a reason
        </option>
        {reasons.map((reason) => (
          <option key={reason}>{reason}</option>
        ))}
      </select>
    </>
  );
}

const Note = () => (
  <>
    <label className="form-label" htmlFor="note">
      Details (optional)
    </label>
    <textarea id="note" name="note" className="form-control mb-3" rows={3} maxLength={500} />
  </>
);

const unavailable = (order: Order, title: string, text: string) => (
  <Empty title={title} text={text} href={`/orders/${order.id}`} cta="Back to order" />
);

export function CancelForm({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  return (
    <WithOrder id={id}>
      {(order) => {
        if (done)
          return unavailable(
            order,
            "Order cancelled",
            order.payment.status === "refund_pending" ? `${money(order.totals.total)} will be refunded to your payment method.` : "You have not been charged."
          );
        if (!canCancel(order)) return unavailable(order, "Cannot cancel", "Orders cannot be cancelled after they are shipped.");
        const submit = (event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const reason = [data.get("reason"), String(data.get("note")).trim()].filter(Boolean).join(" — ");
          updateOrder(order.id, (current) => cancelOrder(current, reason));
          setDone(true);
        };
        return (
          <Shell>
          <form onSubmit={submit}>
            <DetailsBox title={`Cancel order ${order.id}`}>
              <Items items={order.items} />
              <ReasonSelect reasons={CANCEL_REASONS} />
              <Note />
              <p>Cancelling cannot be undone.</p>
              <div className="d-flex flex-wrap align-items-center gap-3">
                <button type="submit" className="btn btn-solid">
                  Confirm cancellation
                </button>
                <a href={`/orders/${order.id}`} className="theme-color">
                  Keep order
                </a>
              </div>
            </DetailsBox>
          </form>
          </Shell>
        );
      }}
    </WithOrder>
  );
}

export function ReturnForm({ id }: { id: string }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  return (
    <WithOrder id={id}>
      {(order) => {
        if (done) return unavailable(order, "Return requested", "We will review your request and arrange a pickup.");
        if (!canReturn(order))
          return unavailable(order, "Return unavailable", `Returns are accepted once, within ${RETURN_WINDOW_DAYS} days of delivery.`);
        const items = Object.entries(picked)
          .filter(([, qty]) => qty > 0)
          .map(([productId, qty]) => ({ productId: Number(productId), qty }));
        const submit = (event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          if (!items.length) return setError("Select at least one item to return.");
          const data = new FormData(event.currentTarget);
          updateOrder(order.id, (current) =>
            requestReturn(current, items, String(data.get("reason")), String(data.get("note")).trim())
          );
          setDone(true);
        };
        return (
          <Shell>
          <form onSubmit={submit}>
            <DetailsBox title={`Return items from ${order.id}`}>
              <Items
                items={order.items}
                action={(item) => (
                  <select
                    className="form-select mk-qty w-auto"
                    aria-label={`Quantity of ${item.name} to return`}
                    value={picked[item.productId] ?? 0}
                    onChange={(event) => setPicked({ ...picked, [item.productId]: Number(event.target.value) })}
                  >
                    {Array.from({ length: item.qty + 1 }, (_, qty) => (
                      <option key={qty} value={qty}>
                        Return {qty}
                      </option>
                    ))}
                  </select>
                )}
              />
              <ReasonSelect reasons={RETURN_REASONS} />
              <Note />
              <p>
                Estimated refund: <strong>{money(refundFor(order, items))}</strong> (delivery fee is not refunded)
              </p>
              {error && !items.length ? (
                <p className="text-danger" role="alert">
                  {error}
                </p>
              ) : null}
              <button type="submit" className="btn btn-solid">
                Submit return request
              </button>
            </DetailsBox>
          </form>
          </Shell>
        );
      }}
    </WithOrder>
  );
}

export function ReviewForm({ id }: { id: string }) {
  return (
    <WithOrder id={id}>
      {(order) => {
        if (order.status !== "delivered") return unavailable(order, "Not yet", "You can review items after delivery.");
        return (
          <Shell>
            {order.items.map((item) => {
              const review = order.reviews.find((entry) => entry.productId === item.productId);
              const submit = (event: FormEvent<HTMLFormElement>) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                updateOrder(order.id, (current) =>
                  addReview(current, item.productId, Number(data.get("rating")), String(data.get("comment")))
                );
              };
              return (
                <DetailsBox title={item.name} key={item.productId}>
                  {review ? (
                    <>
                      <p className="mk-stars" aria-label={`${review.rating} out of 5`}>
                        {"★".repeat(review.rating) + "☆".repeat(5 - review.rating)}
                      </p>
                      <p>{review.comment}</p>
                    </>
                  ) : (
                    <form onSubmit={submit}>
                      <select name="rating" className="form-select mb-3" required defaultValue="" aria-label="Rating">
                        <option value="" disabled>
                          Select rating
                        </option>
                        {[5, 4, 3, 2, 1].map((value) => (
                          <option key={value} value={value}>
                            {"★".repeat(value)} ({value})
                          </option>
                        ))}
                      </select>
                      <textarea name="comment" className="form-control mb-3" rows={3} maxLength={500} required placeholder="Share your experience" />
                      <button type="submit" className="btn btn-solid">
                        Submit review
                      </button>
                    </form>
                  )}
                </DetailsBox>
              );
            })}
          </Shell>
        );
      }}
    </WithOrder>
  );
}
