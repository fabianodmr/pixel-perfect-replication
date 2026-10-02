import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getProduct, type Product } from "./products";

export type CartLine = { slug: string; color: string; qty: number };
type Ctx = {
  lines: (CartLine & { product: Product })[];
  add: (slug: string, color: string, qty?: number) => void;
  setQty: (slug: string, color: string, qty: number) => void;
  clear: () => void;
  subtotal: number;
  count: number;
  open: boolean;
  setOpen: (o: boolean) => void;
};

const CartContext = createContext<Ctx | null>(null);
const KEY = "sc-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try { setRaw(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify(raw)); }, [raw, loaded]);

  const lines = raw.flatMap((l) => {
    const product = getProduct(l.slug);
    return product ? [{ ...l, product }] : [];
  });

  const value: Ctx = {
    lines,
    open,
    setOpen,
    add: (slug, color, qty = 1) => {
      setRaw((r) => {
        const i = r.findIndex((l) => l.slug === slug && l.color === color);
        if (i >= 0) return r.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l));
        return [...r, { slug, color, qty }];
      });
    },
    setQty: (slug, color, qty) =>
      setRaw((r) => r.flatMap((l) => (l.slug === slug && l.color === color ? (qty > 0 ? [{ ...l, qty }] : []) : [l]))),
    clear: () => setRaw([]),
    subtotal: lines.reduce((s, l) => s + l.product.price * l.qty, 0),
    count: lines.reduce((s, l) => s + l.qty, 0),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart outside provider");
  return c;
}
