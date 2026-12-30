"use client";

/* Theme "invoice 1" layout with the order's data. */
import { PAYMENT_LABEL } from "@/lib/shop/orders";
import { money } from "@/lib/shop/pricing";
import { paymentText } from "./Tracking";
import { addressText, formatDate, WithOrder } from "./ui";

export default function Invoice({ id }: { id: string }) {
  return (
    <WithOrder id={id}>
      {(order) => (
        <section className="section-b-space">
          <div className="container">
            <div className="row g-4">
              <div className="col-lg-8 mk-invoice">
                <div className="card">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                      <img src="/assets/images/gradient/logo.png" alt="Multikart" style={{ maxWidth: 130 }} />
                      <div className="text-end">
                        <h5 className="mb-1">Invoice #{order.id}</h5>
                        <p className="mb-0">Date: {formatDate(order.createdAt)}</p>
                      </div>
                    </div>
                    <div className="row mb-4">
                      {(["billing", "address"] as const).map((key) => (
                        <div className={key === "billing" ? "col-sm-6" : "col-sm-6 text-sm-end"} key={key}>
                          <h5 className="mb-2">{key === "billing" ? "Billed to" : "Ship to"}</h5>
                          <p className="mb-0">
                            {order[key].name}
                            <br />
                            {addressText(order[key])}
                            <br />
                            {order[key].phone}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="table-responsive">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>Qty</th>
                            <th>Price</th>
                            <th>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {order.items.map((item) => (
                            <tr key={item.productId}>
                              <td>{item.name}</td>
                              <td>{item.qty}</td>
                              <td>{money(item.price)}</td>
                              <td>{money(item.price * item.qty)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="d-flex justify-content-end">
                      <ul className="list-unstyled text-end d-block">
                        <li className="d-block">Subtotal: {money(order.totals.subtotal)}</li>
                        {order.totals.discount ? <li className="d-block">Discount: −{money(order.totals.discount)}</li> : null}
                        <li className="d-block">Shipping: {money(order.totals.shipping)}</li>
                        <li className="d-block">Tax: {money(order.totals.tax)}</li>
                        <li className="d-block fw-bold">Total: {money(order.totals.total)}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="card">
                  <div className="card-body">
                    <h5 className="mb-3">Payment method</h5>
                    <p>
                      {PAYMENT_LABEL[order.payment.method]} · {order.status === "cancelled" ? "Order cancelled · " : ""}
                      {paymentText(order)}
                    </p>
                    <img src="/assets/images/payment.png" className="img-fluid" alt="" />
                    <button type="button" className="btn btn-solid btn-gradient mt-3" onClick={() => window.print()}>
                      Print / Save PDF
                    </button>
                    <a href={`/orders/${order.id}`} className="btn btn-solid btn-gradient mt-3">
                      back to order
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </WithOrder>
  );
}
