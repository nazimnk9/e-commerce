"use client";

import { useEffect, type MouseEvent } from "react";
import { findItem } from "@/lib/shop/catalogue";
import { FREE_SHIPPING_FROM, money } from "@/lib/shop/pricing";
import { cartItems, clearCart as emptyCart, setQty, useShop } from "@/lib/shop/store";

export default function CartOffcanvas() {
  const shop = useShop();
  const items = cartItems(shop?.cart ?? []).map((item, index) => ({ ...item, key: item.productId, editable: index === 0 }));
  const count = items.reduce((total, item) => total + item.qty, 0);
  const subTotal = items.reduce((total, item) => total + item.price * item.qty, 0);
  const remaining = Math.max(0, FREE_SHIPPING_FROM - subTotal);

  useEffect(() => {
    document.querySelectorAll(".cart_qty_cls").forEach((node) => {
      node.textContent = String(count);
    });
  }, [count]);

  const changeQty = (key: number, amount: number): void => {
    const item = items.find((entry) => entry.key === key);
    if (item) setQty(key, Math.max(1, item.qty + amount));
  };

  const removeItem = (key: number): void => setQty(key, 0);

  const clearCart = (event: MouseEvent<HTMLAnchorElement>): void => {
    event.preventDefault();
    emptyCart();
  };

  return (
    <div className="offcanvas offcanvas-end cart-offcanvas" tabIndex={-1} id="cartOffcanvas">
      <div className="offcanvas-header">
        <h3 className="offcanvas-title">My Cart ({count})</h3>
        <button type="button" className="btn-close" data-bs-dismiss="offcanvas">
          <i className="ri-close-line"></i>
        </button>
      </div>
      <div className="offcanvas-body">
        <div className="pre-text-box">
          <p>{remaining ? `spend ${money(remaining)} More And Enjoy Free Shipping!` : "You Get Free Shipping!"}</p>
          <div className="progress" role="progressbar">
            <div className="progress-bar progress-bar-striped progress-bar-animated" style={{ width: `${Math.min(100, (subTotal / FREE_SHIPPING_FROM) * 100)}%` }}>
              <i className="ri-truck-line"></i>
            </div>
          </div>
        </div>

        <div className="sidebar-title">
          <a href="#!" onClick={clearCart}>
            Clear Cart
          </a>
        </div>

        <div className="cart-media">
          <ul className="cart-product">
            {items.map((item) => (
              <li key={item.key}>
                <div className="media">
                  <a href={findItem(item.key)?.href}>
                    <img src={item.image} className="img-fluid" alt={item.name} />
                  </a>
                  <div className="media-body">
                    <a href={findItem(item.key)?.href}>
                      <h4>{item.name}</h4>
                    </a>
                    <h4 className="quantity">
                      <span>
                        {item.qty} x {money(item.price)}
                      </span>
                    </h4>
                    <div className="qty-box">
                      <div className="input-group qty-container">
                        <button className="btn qty-btn-minus" onClick={() => changeQty(item.key, -1)}>
                          <i className="ri-subtract-line"></i>
                        </button>
                        <input key={item.qty} type="number" readOnly name="qty" className="form-control input-qty" value={item.qty} />
                        <button className="btn qty-btn-plus" onClick={() => changeQty(item.key, 1)}>
                          <i className="ri-add-line"></i>
                        </button>
                      </div>
                    </div>
                    <div className="close-circle">
                      {item.editable ? (
                        <button className="close_button edit-button" data-bs-toggle="modal" data-bs-target="#variationModal">
                          <i className="ri-pencil-line"></i>
                        </button>
                      ) : null}
                      <button className="close_button delete-button" type="button" onClick={() => removeItem(item.key)}>
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <ul className="cart_total">
            <li>
              <div className="total">
                <h5>
                  Sub Total : <span>{money(subTotal)}</span>
                </h5>
              </div>
            </li>
            <li>
              <div className="buttons">
                <a href="/cart" className="btn view-cart">
                  View Cart
                </a>
                <a href="/checkout" className="btn checkout">
                  Check Out
                </a>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}