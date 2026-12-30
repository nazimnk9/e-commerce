"use client";

/*
 * Browser persistence for cart and orders. This is the only module that reads or
 * writes data, so swapping in a real API happens here.
 */
import { useSyncExternalStore } from "react";
import { findItem } from "./catalogue";
import type { Address, CartLine, Order, OrderItem } from "./types";

export interface ShopState {
  cart: CartLine[];
  orders: Order[];
  addresses: Address[];
  lastAdded: number | null;
}

const KEY = "mk-shop-v2";

/* Starting data mirrors what the theme's cart and checkout pages show. */
const seed: ShopState = {
  cart: [
    { productId: 101, qty: 1 },
    { productId: 102, qty: 3 },
    { productId: 103, qty: 1 },
  ],
  orders: [],
  addresses: [
    { name: "New Home", line: "26, Starts Hollow Colony, Denver, Colorado, United States", city: "", zip: "80014", phone: "+1 5551855359" },
    { name: "Old Home", line: "53B, Claire New Street, San Jose, Colorado, United States", city: "", zip: "36954", phone: "+1 5551855359" },
    { name: "Office", line: "21B, Row New Street, San Jose, California, United States", city: "", zip: "32659", phone: "+1 5551855359" },
  ],
  lastAdded: null,
};

let cache: ShopState | null = null;
const listeners = new Set<() => void>();

function read(): ShopState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...seed, ...(JSON.parse(raw) as Partial<ShopState>) } : seed;
  } catch {
    cache = seed;
  }
  return cache;
}

function write(next: ShopState): void {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep state in memory */
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** null during server rendering and hydration */
export function useShop(): ShopState | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export function cartItems(cart: CartLine[]): OrderItem[] {
  return cart.flatMap((line) => {
    const item = findItem(line.productId);
    if (!item) return [];
    return [{ productId: item.productId, name: item.name, image: item.image, price: item.price, qty: line.qty }];
  });
}

export function addAddress(address: Address): void {
  const state = read();
  write({ ...state, addresses: [...state.addresses, address] });
}

export const MAX_QTY = 10;

export function setQty(productId: number, qty: number): void {
  const state = read();
  const cart =
    qty <= 0
      ? state.cart.filter((line) => line.productId !== productId)
      : state.cart.map((line) => (line.productId === productId ? { ...line, qty: Math.min(qty, MAX_QTY) } : line));
  write({ ...state, cart });
}

export function addToCart(productId: number, qty = 1): void {
  const state = read();
  const found = state.cart.find((line) => line.productId === productId);
  const cart = found
    ? state.cart.map((line) => (line === found ? { ...line, qty: Math.min(line.qty + qty, MAX_QTY) } : line))
    : [...state.cart, { productId, qty: Math.min(qty, MAX_QTY) }];
  write({ ...state, cart, lastAdded: productId });
}

export function clearCart(): void {
  write({ ...read(), cart: [] });
}

export function placeOrder(order: Order): void {
  const state = read();
  write({ ...state, orders: [order, ...state.orders], cart: [] });
}

/** Applies a state-machine operation; errors from the operation propagate to the caller. */
export function updateOrder(id: string, operation: (order: Order) => Order): void {
  const state = read();
  write({ ...state, orders: state.orders.map((order) => (order.id === id ? operation(order) : order)) });
}

export const newOrderId = (): string =>
  `MK-${Date.now().toString(36).slice(-5).toUpperCase()}${Math.floor(Math.random() * 36 ** 2).toString(36).toUpperCase().padStart(2, "0")}`;
