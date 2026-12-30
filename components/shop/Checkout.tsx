"use client";

/* Original theme checkout markup, driven by the cart store. */
import { useState, type FormEvent } from "react";
import { calculateTotals, couponError, DELIVERY, money } from "@/lib/shop/pricing";
import { createOrder, PAYMENT_LABEL } from "@/lib/shop/orders";
import { addAddress, cartItems, newOrderId, placeOrder, useShop } from "@/lib/shop/store";
import type { Address, DeliveryMethod, PaymentMethod } from "@/lib/shop/types";
import { Empty, Loading } from "./ui";

const ADDRESS_FIELDS: { key: keyof Address; label: string; pattern?: string }[] = [
  { key: "name", label: "Name" },
  { key: "phone", label: "Phone", pattern: "\\+?[0-9 ]{7,17}" },
  { key: "line", label: "Street address" },
  { key: "city", label: "City" },
  { key: "zip", label: "Pin Code" },
];

function AddressSection({
  title,
  group,
  addresses,
  selected,
  onSelect,
}: {
  title: string;
  group: string;
  addresses: Address[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="checkout-box">
      <div className="checkout-title">
        <h4>{title}</h4>
        <button type="button" data-bs-toggle="modal" data-bs-target="#addAddress" className="d-flex align-items-center btn">
          <i className="ri-add-line me-1"></i> Add New
        </button>
      </div>
      <div className="checkout-detail">
        <div className="row g-3">
          {addresses.map((address, index) => (
            <div className="col-xxl-6 col-lg-12 col-md-6" key={`${group}-${index}`}>
              <div className="delivery-address-box">
                <input className="form-check-input" type="radio" name={group} id={`${group}-${index}`} checked={selected === index} onChange={() => onSelect(index)} />
                <label className="form-check-label" htmlFor={`${group}-${index}`}>
                  <span className="name">{address.name}</span>
                  <span className="address text-content">
                    <span className="text-title">Address :</span> {[address.line, address.city].filter(Boolean).join(", ")}
                  </span>
                  <span className="address text-content">
                    <span className="text-title">Pin Code :</span> {address.zip}
                  </span>
                  <span className="address text-content">
                    <span className="text-title">Phone :</span> {address.phone}
                  </span>
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AddressModal() {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    addAddress(Object.fromEntries(ADDRESS_FIELDS.map(({ key }) => [key, String(data.get(key)).trim()])) as unknown as Address);
    form.reset();
    form.querySelector<HTMLButtonElement>(".btn-close")?.click();
  };
  return (
    <div className="modal fade theme-modal-2" id="addAddress" tabIndex={-1}>
      <div className="modal-dialog modal-dialog-centered">
        <form className="modal-content" onSubmit={submit}>
          <button type="button" className="btn-close" data-bs-dismiss="modal">
            <i className="ri-close-line"></i>
          </button>
          <div className="modal-body">
            <h3 className="modal-title">Add new address</h3>
            {ADDRESS_FIELDS.map((field) => (
              <input key={field.key} name={field.key} className="form-control mb-2" placeholder={field.label} aria-label={field.label} pattern={field.pattern} required />
            ))}
          </div>
          <div className="modal-footer">
            <button type="submit" className="btn btn-solid">
              Save address
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Checkout() {
  const shop = useShop();
  const [shipping, setShipping] = useState(0);
  const [billing, setBilling] = useState(1);
  const [delivery, setDelivery] = useState<DeliveryMethod>("express");
  const [method, setMethod] = useState<PaymentMethod>("cod");
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!shop || submitting) return <Loading />;
  const items = cartItems(shop.cart);
  if (!items.length) return <Empty title="Your cart is empty" text="Add products before checking out." />;
  const totals = calculateTotals(items, delivery, coupon);
  const couponWarning = coupon ? couponError(coupon, totals.subtotal) : null;

  const applyCoupon = () => {
    const next = code.trim().replace("#", "").toUpperCase();
    const problem = couponError(next, totals.subtotal);
    setCoupon(problem ? null : next);
    setCouponMessage(problem ?? `${next} applied.`);
  };

  const order = () => {
    const created = createOrder({
      id: newOrderId(),
      items,
      address: shop.addresses[shipping],
      billing: shop.addresses[billing],
      delivery,
      method,
      coupon: couponWarning ? null : coupon,
    });
    setSubmitting(true);
    placeOrder(created);
    window.location.assign(method === "cod" ? `/order-success?order=${created.id}` : `/payment?order=${created.id}`);
  };

  return (
    <>
      <section className="section-b-space checkout-section-2">
        <div className="container">
          <div className="checkout-page">
            <div className="checkout-form">
              <div className="row g-sm-4 g-3">
                <div className="col-lg-7">
                  <div className="left-sidebar-checkout">
                    <div className="checkout-detail-box">
                      <ul>
                        <li>
                          <AddressSection title="Shipping Address" group="shipping" addresses={shop.addresses} selected={shipping} onSelect={setShipping} />
                        </li>
                        <li>
                          <AddressSection title="Billing Address" group="billing" addresses={shop.addresses} selected={billing} onSelect={setBilling} />
                        </li>
                        <li>
                          <div className="checkout-box">
                            <div className="checkout-title">
                              <h4>Delivery Options</h4>
                            </div>
                            <div className="checkout-detail">
                              <div className="row g-3">
                                {(Object.keys(DELIVERY) as DeliveryMethod[]).map((key) => (
                                  <div className="col-xxl-6 col-lg-12 col-md-6" key={key}>
                                    <div className="delivery-address-box">
                                      <input className="form-check-input" type="radio" name="delivery" id={key} checked={delivery === key} onChange={() => setDelivery(key)} />
                                      <label className="form-check-label" htmlFor={key}>
                                        {DELIVERY[key].label} | {DELIVERY[key].eta}
                                      </label>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </li>
                        <li>
                          <div className="checkout-box">
                            <div className="checkout-title">
                              <h4>Payment Options</h4>
                            </div>
                            <div className="checkout-detail">
                              <div className="row g-3">
                                {(Object.keys(PAYMENT_LABEL) as PaymentMethod[]).map((key) => (
                                  <div className="col-sm-6" key={key}>
                                    <div className="delivery-address-box">
                                      <input className="form-check-input" type="radio" name="payment" id={key} checked={method === key} onChange={() => setMethod(key)} />
                                      <label className="form-check-label" htmlFor={key}>
                                        {PAYMENT_LABEL[key].toUpperCase()}
                                      </label>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="col-lg-5">
                  <div className="checkout-right-box">
                    <div className="checkout-details">
                      <div className="order-box">
                        <div className="title-box">
                          <h4>Summary Order</h4>
                          <p>For a better experience, verify your goods and choose your shipping option.</p>
                        </div>
                        <ul className="qty">
                          {items.map((item) => (
                            <li key={item.productId}>
                              <div className="cart-image">
                                <img src={item.image} className="img-fluid" alt="" />
                              </div>
                              <div className="cart-content">
                                <div>
                                  <h4>{item.name}</h4>
                                  <h5>
                                    {money(item.price)} X {item.qty}
                                  </h5>
                                </div>
                                <span className="text-theme">{money(item.price * item.qty)}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="checkout-details">
                      <div className="order-box">
                        <div className="title-box">
                          <h4>Billing Summary</h4>
                          <div className="promo-code-box">
                            <div className="promo-title">
                              <h5>Promo code</h5>
                              <button type="button" className="btn" data-bs-toggle="modal" data-bs-target="#couponModal">
                                <i className="ri-coupon-line"></i>View All
                              </button>
                            </div>
                            <div className="row g-sm-3 g-2 mb-3">
                              {[0, 1].map((index) => (
                                <div className="col-md-6" key={index}>
                                  <div className="coupon-box">
                                    <div className="card-name">
                                      <h6>Holiday Savings</h6>
                                    </div>
                                    <div className="coupon-content">
                                      <div className="coupon-apply">
                                        <h6 className="coupon-code success-color">#HOLIDAY40</h6>
                                        <a
                                          className="btn theme-btn border-btn copy-btn mt-0"
                                          href="#!"
                                          onClick={(event) => {
                                            event.preventDefault();
                                            setCode("HOLIDAY40");
                                            navigator.clipboard?.writeText("HOLIDAY40").catch(() => {});
                                          }}
                                        >
                                          Copy Code
                                        </a>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="coupon-input-box">
                              <input
                                type="text"
                                id="coupon"
                                className="form-control"
                                placeholder="Enter Coupon Code Here..."
                                value={code}
                                onChange={(event) => setCode(event.target.value)}
                                onKeyDown={(event) => event.key === "Enter" && applyCoupon()}
                              />
                              <button type="button" className="apply-button btn" onClick={applyCoupon}>
                                Apply now
                              </button>
                            </div>
                            {couponMessage ? <p role="status">{couponWarning ?? couponMessage}</p> : null}
                          </div>
                        </div>
                        <div className="custom-box-loader">
                          <ul className="sub-total">
                            <li>
                              Sub Total <span className="count">{money(totals.subtotal)}</span>
                            </li>
                            {totals.discount ? (
                              <li>
                                Discount <span className="count">−{money(totals.discount)}</span>
                              </li>
                            ) : null}
                            <li>
                              Shipping <span className="count">{money(totals.shipping)}</span>
                            </li>
                            <li>
                              Tax <span className="count">{money(totals.tax)}</span>
                            </li>
                            <li>
                              <h4 className="txt-muted">Points</h4>
                              <h4 className="price txt-muted">$65.66</h4>
                            </li>
                            <li className="border-cls">
                              <label htmlFor="ponts" className="form-check-label m-0">
                                Would you prefer to pay using points?
                              </label>
                              <input type="checkbox" id="ponts" className="checkbox_animated check-it" />
                            </li>
                            <li>
                              <h4>Wallet Balance</h4>
                              <h4 className="price">$8.47</h4>
                            </li>
                            <li className="border-cls">
                              <label htmlFor="wallet" className="form-check-label m-0">
                                Would you prefer to pay using wallet?
                              </label>
                              <input type="checkbox" id="wallet" className="checkbox_animated check-it" />
                            </li>
                          </ul>
                        </div>
                        <ul className="total">
                          <li>
                            Total <span className="count">{money(totals.total)}</span>
                          </li>
                        </ul>
                        <div className="text-end">
                          <button type="button" className="btn order-btn" onClick={order}>
                            Place Order
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <AddressModal />
    </>
  );
}
