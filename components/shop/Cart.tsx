"use client";

/* Original theme cart page markup, driven by the cart store. */
import { findItem } from "@/lib/shop/catalogue";
import { money } from "@/lib/shop/pricing";
import { cartItems, MAX_QTY, setQty, useShop } from "@/lib/shop/store";
import { Empty, Loading } from "./ui";

function Qty({ id, qty }: { id: number; qty: number }) {
  return (
    <div className="qty-box">
      <div className="input-group qty-container">
        <button className="btn qty-btn-minus" type="button" aria-label="Decrease quantity" onClick={() => setQty(id, Math.max(1, qty - 1))}>
          <i className="ri-arrow-left-s-line"></i>
        </button>
        <input key={qty} type="number" readOnly name="qty" className="form-control input-qty" value={qty} />
        <button className="btn qty-btn-plus" type="button" aria-label="Increase quantity" onClick={() => setQty(id, Math.min(MAX_QTY, qty + 1))}>
          <i className="ri-arrow-right-s-line"></i>
        </button>
      </div>
    </div>
  );
}

function Remove({ id, name }: { id: number; name: string }) {
  return (
    <a
      href="#!"
      className="icon remove-btn"
      aria-label={`Remove ${name}`}
      onClick={(event) => {
        event.preventDefault();
        setQty(id, 0);
      }}
    >
      <i className="ri-close-line"></i>
    </a>
  );
}

export default function Cart() {
  const shop = useShop();
  if (!shop) return <Loading />;
  const items = cartItems(shop.cart);
  if (!items.length) return <Empty title="Your cart is empty" text="Add products to your cart to check out." />;
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <section className="cart-section section-b-space">
      <div className="container">
        <div className="table-responsive">
          <table className="table cart-table">
            <thead>
              <tr className="table-head">
                <th>image</th>
                <th>product name</th>
                <th>price</th>
                <th>quantity</th>
                <th>total</th>
                <th>action</th>
              </tr>
            </thead>
            {items.map((item) => {
              const info = findItem(item.productId)!;
              const price = (
                <>
                  {money(item.price)} {info.oldPrice ? <del>{money(info.oldPrice)}</del> : null}
                </>
              );
              return (
                <tbody key={item.productId}>
                  <tr>
                    <td>
                      <a href={info.href}>
                        <img src={item.image} className="img-fluid" alt="" />
                      </a>
                    </td>
                    <td>
                      <a href={info.href}>{item.name}</a>
                      <div className="mobile-cart-content row">
                        <div className="col">
                          <Qty id={item.productId} qty={item.qty} />
                        </div>
                        <div className="col table-price">
                          <h2 className="td-color">{price}</h2>
                        </div>
                        <div className="col">
                          <h2 className="td-color">
                            <Remove id={item.productId} name={item.name} />
                          </h2>
                        </div>
                      </div>
                    </td>
                    <td className="table-price">
                      <h2>{price}</h2>
                      {info.oldPrice ? <h6 className="theme-color">You Save : {money(info.oldPrice - item.price)}</h6> : null}
                    </td>
                    <td>
                      <Qty id={item.productId} qty={item.qty} />
                    </td>
                    <td>
                      <h2 className="td-color">{money(item.price * item.qty)}</h2>
                    </td>
                    <td>
                      <Remove id={item.productId} name={item.name} />
                    </td>
                  </tr>
                </tbody>
              );
            })}
            <tfoot>
              <tr>
                <td colSpan={4} className="d-md-table-cell d-none">
                  total price :
                </td>
                <td className="d-md-none">total price :</td>
                <td>
                  <h2>{money(total)}</h2>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="row cart-buttons">
          <div className="col-6">
            <a href="/shop" className="btn btn-solid text-capitalize">
              continue shopping
            </a>
          </div>
          <div className="col-6">
            <a href="/checkout" className="btn btn-solid text-capitalize">
              check out
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
