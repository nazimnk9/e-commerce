"use client";

/* Original theme order-tracking markup; also used as the order detail view. */
import type { ReactNode } from "react";
import { DELIVERY, money } from "@/lib/shop/pricing";
import { PAYMENT_LABEL } from "@/lib/shop/orders";
import type { Order } from "@/lib/shop/types";
import OrderStatus from "./OrderStatus";
import { addressText, DetailsBox, formatDate, StatusBadge, WithOrder } from "./ui";

export function paymentText(order: Order): string {
  const status = { unpaid: "PENDING", failed: "FAILED", paid: "COMPLETED", refund_pending: "REFUND PENDING", refunded: "REFUNDED" };
  const partial = order.payment.status === "refunded" && (order.returnRequest?.refundAmount ?? order.totals.total) < order.totals.total;
  return partial ? "PARTIALLY REFUNDED" : status[order.payment.status];
}

export function OrderBody({ order, actions, children }: { order: Order; actions?: ReactNode; children?: ReactNode }) {
  const request = order.returnRequest;
  return (
    <>
      <div className="title-header mb-3 d-flex flex-wrap align-items-center gap-3">
        <h5 className="mb-0">Order Number: #{order.id}</h5>
        <StatusBadge order={order} />
        <div className="ms-auto d-flex flex-wrap gap-2">{actions}</div>
      </div>

      <OrderStatus order={order} />

      <div className="table-responsive">
        <table className="table tacking-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Full Name</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Sub Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.productId}>
                <td className="product-image">
                  <img src={item.image} className="img-fluid" alt="" />
                </td>
                <td>
                  <h6>{item.name}</h6>
                </td>
                <td>
                  <h6>{money(item.price)}</h6>
                </td>
                <td>
                  <h6>{item.qty}</h6>
                </td>
                <td>
                  <h6>{money(item.price * item.qty)}</h6>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="summary-details my-3">
        <div className="row g-4">
          <div className="col-xxl-8 col-lg-12 col-md-7">
            <div className="details-box">
              <h3 className="order-title">Consumer Details</h3>
              <div className="customer-detail tracking-wrapper">
                <ul className="row g-3">
                  {(["billing", "address"] as const).map((key) => (
                    <li className="col-sm-6" key={key}>
                      <label>{key === "billing" ? "Billing" : "Shipping"} Address:</label>
                      <h4>
                        {addressText(order[key])} <br /> Phone : {order[key].phone}
                      </h4>
                    </li>
                  ))}
                  <li className="col-sm-6">
                    <label>Delivery Slot:</label>
                    <h4>
                      {DELIVERY[order.delivery].label} | {DELIVERY[order.delivery].eta}
                    </h4>
                  </li>
                  <li className="col-sm-3">
                    <label>Payment Mode:</label>
                    <div className="d-flex align-items-center gap-2">
                      <h4>{PAYMENT_LABEL[order.payment.method].toUpperCase()}</h4>
                    </div>
                  </li>
                  <li className="col-sm-3">
                    <label>Payment Status:</label>
                    <div className="d-flex align-items-center gap-2">
                      <h4>{paymentText(order)}</h4>
                    </div>
                  </li>
                  {order.shipment ? (
                    <li className="col-12">
                      <label>Courier / Tracking Number:</label>
                      <h4>
                        {order.shipment.courier} · {order.shipment.trackingNumber}
                      </h4>
                    </li>
                  ) : null}
                </ul>
              </div>
            </div>
          </div>
          <div className="col-xxl-4 col-lg-12 col-md-5">
            <div className="details-box">
              <h3 className="fw-semibold mb-3 order-title"> Summary </h3>
              <ul className="tracking-total tracking-wrapper">
                <li>
                  Sub Total <span>{money(order.totals.subtotal)}</span>
                </li>
                {order.totals.discount ? (
                  <li>
                    Discount <span>−{money(order.totals.discount)}</span>
                  </li>
                ) : null}
                <li>
                  Shipping <span>{money(order.totals.shipping)}</span>
                </li>
                <li>
                  Tax <span>{money(order.totals.tax)}</span>
                </li>
                <li>
                  Total <span>{money(order.totals.total)}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {request ? (
        <DetailsBox title="Return request">
          <p className="mb-1">
            <strong>Reason:</strong> {request.reason}
            {request.note ? ` — ${request.note}` : ""}
          </p>
          <p className="mb-1">
            <strong>Items:</strong>{" "}
            {request.items.map((picked) => `${order.items.find((item) => item.productId === picked.productId)?.name} × ${picked.qty}`).join(", ")}
          </p>
          <p className="mb-0">
            <strong>Refund amount:</strong> {money(request.refundAmount)}
          </p>
        </DetailsBox>
      ) : null}
      {children}
    </>
  );
}

export default function Tracking({ initialId }: { initialId: string }) {
  return (
    <WithOrder id={initialId}>
      {(order, orders) => (
        <section className="tracking-page section-b-space">
          <div className="container">
            <OrderBody
              order={order}
              actions={
                <a className="btn btn-sm btn-solid" href={`/orders/${order.id}`}>
                  Manage order
                </a>
              }
            />
            {orders.length > 1 ? (
              <div className="table-responsive">
                <table className="table tacking-table">
                  <thead>
                    <tr>
                      <th>Order Number</th>
                      <th>Order Date</th>
                      <th>Total Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders
                      .filter((entry) => entry.id !== order.id)
                      .map((entry) => (
                        <tr key={entry.id}>
                          <td className="product-image">
                            <h6>#{entry.id}</h6>
                          </td>
                          <td>
                            <h6>{formatDate(entry.createdAt, true)}</h6>
                          </td>
                          <td>
                            <h6>{money(entry.totals.total)}</h6>
                          </td>
                          <td>
                            <StatusBadge order={entry} />
                          </td>
                          <td>
                            <h6>
                              <a href={`/order-tracking?order=${entry.id}`} aria-label={`Track ${entry.id}`}>
                                <i className="ri-eye-line"></i>
                              </a>
                            </h6>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </section>
      )}
    </WithOrder>
  );
}
