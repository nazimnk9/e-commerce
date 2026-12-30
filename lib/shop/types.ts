/* Domain model for cart and order operations. All money values are integer cents. */

export interface CartLine {
  productId: number;
  qty: number;
}

export interface Address {
  name: string;
  phone: string;
  line: string;
  city: string;
  zip: string;
}

export type DeliveryMethod = "standard" | "express";
export type PaymentMethod =
  | "cod"
  | "paypal"
  | "stripe"
  | "sslcommerz"
  | "flutterwave"
  | "paystack"
  | "mollie"
  | "bank"
  | "bkash"
  | "ccavenue"
  | "phonepe"
  | "instamojo";

export type OrderStatus =
  | "pending_payment"
  | "placed"
  | "confirmed"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "failed" | "paid" | "refund_pending" | "refunded";

export type ReturnStatus = "requested" | "approved" | "rejected" | "received" | "refunded";

export interface OrderItem {
  productId: number;
  name: string;
  image: string;
  price: number;
  qty: number;
}

export interface Totals {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface ReturnRequest {
  status: ReturnStatus;
  items: { productId: number; qty: number }[];
  reason: string;
  note: string;
  refundAmount: number;
}

export interface Review {
  productId: number;
  rating: number;
  comment: string;
  at: string;
}

export interface OrderEvent {
  at: string;
  label: string;
  note?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  totals: Totals;
  coupon: string | null;
  address: Address;
  billing: Address;
  delivery: DeliveryMethod;
  payment: { method: PaymentMethod; status: PaymentStatus; reference?: string };
  shipment?: { courier: string; trackingNumber: string };
  deliveredAt?: string;
  cancelReason?: string;
  returnRequest?: ReturnRequest;
  reviews: Review[];
  events: OrderEvent[];
}
