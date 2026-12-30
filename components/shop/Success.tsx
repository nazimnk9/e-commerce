"use client";

/* Original theme order-success markup, showing the placed order. */
import { expectedDelivery, PAYMENT_LABEL } from "@/lib/shop/orders";
import { money } from "@/lib/shop/pricing";
import Checkmark from "./Checkmark";
import { Empty, formatDate, WithOrder } from "./ui";

export default function Success({ id }: { id: string }) {
  return (
    <WithOrder id={id}>
      {(order) =>
        order.status === "pending_payment" || order.status === "cancelled" ? (
          <Empty title="Order not confirmed" text="See the order for its current status." href={`/orders/${order.id}`} cta="view order" />
        ) : (
          <>
            <section className="section-b-space light-layout">
              <div className="container">
                <div className="row">
                  <div className="col-md-12">
                    <div className="success-text">
                      <Checkmark />
                      <h2>thank you</h2>
                      <p>
                        {order.payment.status === "paid" ? "Payment is successfully processed and your order is on the way" : "Your order is placed. Please pay on delivery."}
                      </p>
                      <p className="font-weight-bold">
                        {order.payment.reference ? `Transaction ID:${order.payment.reference}` : `Order ID:${order.id}`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="section-b-space">
              <div className="container">
                <div className="row">
                  <div className="col-lg-6">
                    <div className="product-order">
                      <table className="table product-order-table">
                        <thead>
                          <tr>
                            <th></th>
                            <th>product name</th>
                            <th>quantity</th>
                            <th>price</th>
                          </tr>
                        </thead>
                        <tbody>
                          {order.items.map((item) => (
                            <tr key={item.productId}>
                              <td>
                                <img src={item.image} alt="" className="img-fluid" />
                              </td>
                              <td>{item.name}</td>
                              <td>{item.qty}</td>
                              <td>{money(item.price * item.qty)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          {[
                            ["subtotal", money(order.totals.subtotal)],
                            ...(order.totals.discount ? [["discount", `−${money(order.totals.discount)}`]] : []),
                            ["shipping", money(order.totals.shipping)],
                            ["tax(GST)", money(order.totals.tax)],
                            ["total", money(order.totals.total)],
                          ].map(([label, value]) => (
                            <tr key={label}>
                              <td colSpan={2}>{label}</td>
                              <td colSpan={2}>{value}</td>
                            </tr>
                          ))}
                        </tfoot>
                      </table>
                    </div>
                  </div>
                  <div className="col-lg-6">
                    <div className="order-success-sec">
                      <div className="row">
                        <div className="col-sm-6">
                          <h4>summery</h4>
                          <ul className="order-detail">
                            <li>order ID: {order.id}</li>
                            <li>Order Date: {formatDate(order.createdAt)}</li>
                            <li>Order Total: {money(order.totals.total)}</li>
                          </ul>
                        </div>
                        <div className="col-sm-6">
                          <h4>shipping address</h4>
                          <ul className="order-detail">
                            <li>{order.address.name}</li>
                            <li>{order.address.line}</li>
                            <li>{[order.address.city, order.address.zip].filter(Boolean).join(", ")}</li>
                            <li>Contact No. {order.address.phone}</li>
                          </ul>
                        </div>
                        <div className="col-sm-12 payment-mode">
                          <h4>payment method</h4>
                          <p>
                            {order.payment.method === "cod"
                              ? "Pay on Delivery (Cash/Card). Cash on delivery (COD) available. Card/Net banking acceptance subject to device availability."
                              : PAYMENT_LABEL[order.payment.method]}
                          </p>
                        </div>
                        <div className="col-md-12">
                          <div className="delivery-sec">
                            <h3>
                              expected date of delivery: <span>{formatDate(expectedDelivery(order))}</span>
                            </h3>
                            <a href={`/order-tracking?order=${order.id}`}>track order</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )
      }
    </WithOrder>
  );
}
