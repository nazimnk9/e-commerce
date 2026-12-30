"use client";

import { money } from "@/lib/shop/pricing";
import { cartItems, useShop } from "@/lib/shop/store";

export default function AddToCartModal() {
  const shop = useShop();
  const item = cartItems([{ productId: shop?.lastAdded ?? 1, qty: 1 }])[0];
  return (
    <div className="modal fade theme-modal-2 addtocart-modal" id="addtocart" tabIndex={-1}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <button type="button" className="btn-close" data-bs-dismiss="modal">
            <i className="ri-close-line"></i>
          </button>
          <div className="modal-body">
            <h3 className="modal-title">Added to cart</h3>
            <div className="row g-3 align-items-center">
              <div className="col-4">
                <img src={item.image} alt="" className="img-fluid" />
              </div>
              <div className="col-8">
                <h4>{item.name}</h4>
                <h5 className="price">{money(item.price)}</h5>
                <p className="mb-0">Available for immediate dispatch.</p>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-light" data-bs-dismiss="modal">
              Continue shopping
            </button>
            <a href="/checkout" className="btn btn-solid btn-gradient">
              checkout
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}