import type { DeliveryMethod, OrderItem, Totals } from "./types";

export const TAX_RATE = 0.05;
export const FREE_SHIPPING_FROM = 15000;

export const DELIVERY: Record<DeliveryMethod, { label: string; eta: string; days: number; fee: number }> = {
  standard: { label: "Standard Delivery", eta: "Approx 5 to 7 Days", days: 7, fee: 500 },
  express: { label: "Express Delivery", eta: "Schedule", days: 2, fee: 1500 },
};

export const COUPONS: Record<string, { label: string; percent?: number; freeShipping?: boolean; minSubtotal: number }> = {
  HOLIDAY40: { label: "40% off orders over $50", percent: 40, minSubtotal: 5000 },
  SAVE10: { label: "10% off orders over $50", percent: 10, minSubtotal: 5000 },
  FREESHIP: { label: "Free delivery over $20", freeShipping: true, minSubtotal: 2000 },
};

export const money = (cents: number): string => `$${(cents / 100).toFixed(2)}`;

export function couponError(code: string, subtotal: number): string | null {
  const coupon = COUPONS[code];
  if (!coupon) return "This coupon code is not valid.";
  if (subtotal < coupon.minSubtotal) return `Add items worth ${money(coupon.minSubtotal - subtotal)} more to use ${code}.`;
  return null;
}

export function calculateTotals(items: OrderItem[], delivery: DeliveryMethod, code: string | null): Totals {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const coupon = code && !couponError(code, subtotal) ? COUPONS[code] : undefined;
  const discount = coupon?.percent ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const free = !subtotal || coupon?.freeShipping || (delivery === "standard" && subtotal >= FREE_SHIPPING_FROM);
  const shipping = free ? 0 : DELIVERY[delivery].fee;
  const tax = Math.round((subtotal - discount) * TAX_RATE);
  return { subtotal, discount, shipping, tax, total: subtotal - discount + shipping + tax };
}
