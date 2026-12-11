// The print shop cart: designs ready to print, kept in this browser (survives reloads and coming
// back later). Each line points at the uploaded print files; prices are recomputed by the server.
import { useCallback, useEffect, useState } from "react";
import type { Selection } from "./catalog";

export type CartLine = {
  id: string;
  slug: string;
  options: Selection;
  quantity: number;
  /** Gelato files: one multi-page PDF ("default"), or one image per side ("default" = front, "back") */
  files: { type: string; url: string }[];
  /** Small JPEG previews, one per side */
  previews: string[];
  /** Price shown when added (display only; the server recalculates) */
  price: number | null;
  /** Saved designer state, so "Edit design" reopens it */
  designKey?: string;
  addedAt: number;
};

const KEY = "cc-print-cart-v1";
const EVENT = "cc-print-cart";
const MAX_AGE = 60 * 86_400_000;

function read(): CartLine[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartLine[];
    return Array.isArray(v) ? v.filter((l) => l && l.slug && Date.now() - l.addedAt < MAX_AGE) : [];
  } catch {
    return [];
  }
}
function write(lines: CartLine[]) {
  try {
    if (lines.length) localStorage.setItem(KEY, JSON.stringify(lines.slice(0, 25)));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage full or private mode */
  }
  window.dispatchEvent(new Event(EVENT));
}

export const cartLines = read;
export function addToCart(line: Omit<CartLine, "id" | "addedAt">) {
  const next = [...read(), { ...line, id: Math.random().toString(36).slice(2, 10), addedAt: Date.now() }];
  write(next);
  return next;
}
export const updateLine = (id: string, patch: Partial<CartLine>) => write(read().map((l) => (l.id === id ? { ...l, ...patch } : l)));
export const removeLine = (id: string) => write(read().filter((l) => l.id !== id));
export const clearCart = () => write([]);

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);
  useEffect(() => {
    const sync = () => setLines(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return {
    lines,
    count: lines.length,
    update: useCallback(updateLine, []),
    remove: useCallback(removeLine, []),
    clear: useCallback(clearCart, []),
  };
}

/** Orders this browser placed (so customers can find their order pages again). */
const ORDERS_KEY = "cc-print-orders";
export function rememberOrder(id: string, token: string, number?: number) {
  try {
    const list = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]") as { id: string; token: string; number?: number; at: number }[];
    localStorage.setItem(ORDERS_KEY, JSON.stringify([{ id, token, number, at: Date.now() }, ...list.filter((o) => o.id !== id)].slice(0, 20)));
  } catch {
    /* ignore */
  }
}
export function rememberedOrders(): { id: string; token: string; number?: number; at: number }[] {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY) ?? "[]");
  } catch {
    return [];
  }
}
