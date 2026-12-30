"use client";

import { useEffect } from "react";
import { addToCart } from "@/lib/shop/store";

/*
 * Delegated handler for [data-add-to-cart]. Slick clones slides as raw DOM, so
 * per-element React handlers would not fire on the clones.
 */
export default function CartBridge() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = (event.target as Element).closest<HTMLElement>("[data-add-to-cart]");
      if (!target) return;
      const input = target.closest(".product-page-details")?.querySelector<HTMLInputElement>("input[name=quantity]");
      addToCart(Number(target.dataset.addToCart), Math.max(1, Number.parseInt(input?.value ?? "1", 10) || 1));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
