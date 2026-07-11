// Cart state persisted to localStorage. Framework-agnostic — no Firebase writes.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CartLine, MenuItem } from "./types";

interface CartValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (item: MenuItem, qty?: number) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
}

const Ctx = createContext<CartValue | null>(null);
const KEY = "th_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  // Hydrate after mount to avoid SSR/localStorage hydration mismatch.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines]);

  const value: CartValue = {
    lines,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal: lines.reduce((s, l) => s + l.price * l.quantity, 0),
    add: (item, qty = 1) =>
      setLines((prev) => {
        const idx = prev.findIndex((l) => l.id === item.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          return next;
        }
        return [
          ...prev,
          { id: item.id, name: item.name, price: item.price, image: item.image, quantity: qty },
        ];
      }),
    remove: (id) => setLines((prev) => prev.filter((l) => l.id !== id)),
    setQty: (id, qty) =>
      setLines((prev) =>
        prev
          .map((l) => (l.id === id ? { ...l, quantity: Math.max(0, qty) } : l))
          .filter((l) => l.quantity > 0),
      ),
    clear: () => setLines([]),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart must be used inside <CartProvider>");
  return v;
}
