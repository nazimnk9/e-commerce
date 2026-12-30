/*
 * Order state machine. Pure functions: each takes an order and returns a new one,
 * or throws if the operation is not allowed in the current state. A real backend
 * must enforce these same rules on the server.
 */
import { calculateTotals, DELIVERY } from "./pricing";
import type {
  Address,
  DeliveryMethod,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  ReturnStatus,
} from "./types";

export const RETURN_WINDOW_DAYS = 7;
const DAY = 86_400_000;

export const STEPS: OrderStatus[] = ["placed", "confirmed", "packed", "shipped", "out_for_delivery", "delivered"];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Awaiting payment",
  placed: "Order placed",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const RETURN_LABEL: Record<ReturnStatus, string> = {
  requested: "Return requested",
  approved: "Return approved",
  rejected: "Return rejected",
  received: "Item received",
  refunded: "Refunded",
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cod: "Cash on delivery",
  paypal: "PAYPAL",
  stripe: "STRIPE",
  sslcommerz: "SSLCOMMERZ",
  flutterwave: "FLUTTERWAVE",
  paystack: "PAYSTACK",
  mollie: "MOLLIE",
  bank: "BANK TRANSFER",
  bkash: "BKASH",
  ccavenue: "CCAVENUE",
  phonepe: "PHONEPE",
  instamojo: "INSTAMOJO",
};

export const CANCEL_REASONS = [
  "Ordered by mistake",
  "Found a better price",
  "Delivery takes too long",
  "Wrong address or item",
  "Other",
];

export const RETURN_REASONS = [
  "Damaged or defective",
  "Wrong item received",
  "Size or fit issue",
  "Not as described",
  "Changed my mind",
];

const now = () => new Date().toISOString();

function log(order: Order, label: string, note?: string, patch: Partial<Order> = {}): Order {
  return { ...order, ...patch, events: [...order.events, { at: now(), label, note }] };
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

export interface NewOrder {
  id: string;
  items: OrderItem[];
  address: Address;
  billing?: Address;
  delivery: DeliveryMethod;
  method: PaymentMethod;
  coupon: string | null;
}

export function createOrder({ id, items, address, delivery, billing, method, coupon }: NewOrder): Order {
  assert(items.length, "Your cart is empty.");
  const totals = calculateTotals(items, delivery, coupon);
  const status: OrderStatus = method === "cod" ? "placed" : "pending_payment";
  const order: Order = {
    id,
    createdAt: now(),
    status,
    items,
    totals,
    coupon,
    address,
    billing: billing ?? address,
    delivery,
    payment: { method, status: "unpaid" },
    reviews: [],
    events: [],
  };
  return log(order, STATUS_LABEL[status]);
}

export function recordPayment(order: Order, success: boolean): Order {
  assert(order.status === "pending_payment", "This order is not awaiting payment.");
  if (!success) {
    return log(order, "Payment failed", "You can retry or cancel the order.", {
      payment: { ...order.payment, status: "failed" },
    });
  }
  const reference = `TXN-${Date.now().toString(36).toUpperCase()}`;
  return log(order, STATUS_LABEL.placed, `Payment received (${reference})`, {
    status: "placed",
    payment: { ...order.payment, status: "paid", reference },
  });
}

export const canCancel = (order: Order): boolean =>
  ["pending_payment", "placed", "confirmed", "packed"].includes(order.status);

export function cancelOrder(order: Order, reason: string): Order {
  assert(canCancel(order), "This order can no longer be cancelled.");
  const paid = order.payment.status === "paid";
  return log(order, STATUS_LABEL.cancelled, reason, {
    status: "cancelled",
    cancelReason: reason,
    payment: paid ? { ...order.payment, status: "refund_pending" } : order.payment,
  });
}

export function nextStatus(order: Order): OrderStatus | null {
  const index = STEPS.indexOf(order.status);
  return index >= 0 && index < STEPS.length - 1 ? STEPS[index + 1] : null;
}

export function advanceOrder(order: Order, shipment?: Order["shipment"]): Order {
  const next = nextStatus(order);
  assert(next, "This order cannot be moved forward.");
  const patch: Partial<Order> = { status: next };
  if (next === "shipped") {
    assert(shipment?.courier.trim() && shipment.trackingNumber.trim(), "Courier and tracking number are required.");
    patch.shipment = shipment;
  }
  if (next === "delivered") {
    patch.deliveredAt = now();
    if (order.payment.method === "cod") patch.payment = { ...order.payment, status: "paid" };
  }
  const note = next === "shipped" ? `${shipment!.courier} · ${shipment!.trackingNumber}` : undefined;
  return log(order, STATUS_LABEL[next], note, patch);
}

export function returnDeadline(order: Order): Date | null {
  return order.deliveredAt ? new Date(Date.parse(order.deliveredAt) + RETURN_WINDOW_DAYS * DAY) : null;
}

export function canReturn(order: Order): boolean {
  const deadline = returnDeadline(order);
  return order.status === "delivered" && !order.returnRequest && !!deadline && Date.now() <= deadline.getTime();
}

/* Refund covers the returned goods after discount, plus their tax. Delivery fees are not refunded. */
export function refundFor(order: Order, items: { productId: number; qty: number }[]): number {
  const { subtotal, discount, tax } = order.totals;
  const value = items.reduce((sum, picked) => {
    const item = order.items.find((entry) => entry.productId === picked.productId);
    return sum + (item ? item.price * picked.qty : 0);
  }, 0);
  return subtotal ? Math.round((value * (subtotal - discount + tax)) / subtotal) : 0;
}

export function requestReturn(order: Order, items: { productId: number; qty: number }[], reason: string, note: string): Order {
  assert(canReturn(order), "This order is not eligible for return.");
  assert(items.length, "Select at least one item to return.");
  for (const picked of items) {
    const item = order.items.find((entry) => entry.productId === picked.productId);
    assert(item && picked.qty >= 1 && picked.qty <= item.qty, "Invalid return quantity.");
  }
  return log(order, RETURN_LABEL.requested, reason, {
    returnRequest: { status: "requested", items, reason, note, refundAmount: refundFor(order, items) },
  });
}

const RETURN_FLOW: Record<ReturnStatus, ReturnStatus[]> = {
  requested: ["approved", "rejected"],
  approved: ["received"],
  received: ["refunded"],
  rejected: [],
  refunded: [],
};

export const returnActions = (order: Order): ReturnStatus[] =>
  order.returnRequest ? RETURN_FLOW[order.returnRequest.status] : [];

export function updateReturn(order: Order, status: ReturnStatus): Order {
  assert(order.returnRequest && returnActions(order).includes(status), "Invalid return update.");
  return log(order, RETURN_LABEL[status], undefined, {
    returnRequest: { ...order.returnRequest, status },
    payment: status === "refunded" ? { ...order.payment, status: "refunded" } : order.payment,
  });
}

/* Refund for a cancelled prepaid order. */
export function completeRefund(order: Order): Order {
  assert(order.payment.status === "refund_pending", "No refund is pending.");
  return log(order, "Refund completed", undefined, { payment: { ...order.payment, status: "refunded" } });
}

export function addReview(order: Order, productId: number, rating: number, comment: string): Order {
  assert(order.status === "delivered", "You can review items after delivery.");
  assert(order.items.some((item) => item.productId === productId), "Item not found in this order.");
  assert(!order.reviews.some((review) => review.productId === productId), "You already reviewed this item.");
  assert(rating >= 1 && rating <= 5, "Choose a rating from 1 to 5.");
  return log(order, "Review submitted", undefined, {
    reviews: [...order.reviews, { productId, rating, comment: comment.trim(), at: now() }],
  });
}

export function expectedDelivery(order: Order): Date {
  return new Date(Date.parse(order.createdAt) + DELIVERY[order.delivery].days * DAY);
}
