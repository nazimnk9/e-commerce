"use client";

import { money } from "@/lib/shop/pricing";
import { PAYMENT_LABEL, recordPayment } from "@/lib/shop/orders";
import { updateOrder } from "@/lib/shop/store";
import { Empty, WithOrder } from "./ui";

/* Stand-in for a hosted payment gateway. No card or wallet details are collected. */
export default function Payment({ id }: { id: string }) {
  return (
    <WithOrder id={id}>
      {(order) => {
        if (order.status !== "pending_payment") {
          return <Empty title="Nothing to pay" text="This order is not awaiting payment." href={`/orders/${order.id}`} cta="View order" />;
        }
        const pay = (success: boolean) => {
          updateOrder(order.id, (current) => recordPayment(current, success));
          if (success) window.location.assign(`/order-success?order=${order.id}`);
        };
        return (
          <section className="section-b-space checkout-section-2">
            <div className="container">
              <div className="checkout-page">
                <div className="checkout-box">
                  <div className="checkout-title">
                    <h4>Secure payment (demo)</h4>
                  </div>
                  <div className="checkout-detail">
                    <p>
                      Order <strong>{order.id}</strong> · {PAYMENT_LABEL[order.payment.method]}
                    </p>
                    <h2 className="mb-2">{money(order.totals.total)}</h2>
                    <p>This is a test gateway. Choose the result to simulate. No money is charged.</p>
                    {order.payment.status === "failed" ? (
                      <p className="text-danger" role="alert">
                        Payment failed. You have not been charged. Please try again.
                      </p>
                    ) : null}
                    <div className="d-flex flex-wrap align-items-center gap-3">
                      <button type="button" className="btn btn-solid" onClick={() => pay(true)}>
                        Simulate successful payment
                      </button>
                      <button type="button" className="btn btn-outline" onClick={() => pay(false)}>
                        Simulate failure
                      </button>
                      <a href={`/orders/${order.id}/cancel`} className="theme-color">
                        Cancel order
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      }}
    </WithOrder>
  );
}
