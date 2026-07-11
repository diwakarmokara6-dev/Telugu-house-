import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { Minus, Plus, Tag, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { EmptyState, Section } from "@/components/ui-kit";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/lib/toast";
import { DELIVERY_FEE, TAX_RATE, inr } from "@/lib/format";
import { firebaseConfigured, getDb } from "@/lib/firebase";
import type { Coupon } from "@/lib/types";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Cart — TELUGU HOUSE" }] }),
  component: CartPage,
});

function CartPage() {
  const { lines, setQty, remove, subtotal } = useCart();
  const { toast } = useToast();
  const router = useRouter();

  // Applied coupon lives on the cart page so it survives across the flow via sessionStorage.
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("th_coupon");
    if (raw) setCoupon(JSON.parse(raw));
  }, []);
  useEffect(() => {
    if (coupon) sessionStorage.setItem("th_coupon", JSON.stringify(coupon));
    else sessionStorage.removeItem("th_coupon");
  }, [coupon]);

  const discountAmt = coupon ? Math.round((subtotal * coupon.discount) / 100) : 0;
  const taxedBase = Math.max(0, subtotal - discountAmt);
  const tax = Math.round(taxedBase * TAX_RATE);
  const delivery = subtotal > 499 ? 0 : subtotal > 0 ? DELIVERY_FEE : 0;
  const total = taxedBase + tax + delivery;

  const applyCoupon = async () => {
    const c = code.trim().toUpperCase();
    if (!c) return;
    // Built-in codes always work so the coupon feature is demonstrable even without Firestore data.
    const builtin: Record<string, number> = { WELCOME10: 10, TELUGU20: 20, BIRYANI15: 15 };
    if (builtin[c]) {
      setCoupon({ code: c, discount: builtin[c] });
      toast(`Coupon applied — ${builtin[c]}% off`, "success");
      return;
    }
    // Look up in Firestore if configured.
    if (firebaseConfigured) {
      const db = getDb();
      if (db) {
        const snap = await getDocs(query(collection(db, "coupons"), where("code", "==", c)));
        if (!snap.empty) {
          const data = snap.docs[0].data() as Coupon;
          const expired = data.expiry && data.expiry.toDate() < new Date();
          if (expired) return toast("This coupon has expired", "error");
          setCoupon({ code: c, discount: data.discount });
          toast(`Coupon applied — ${data.discount}% off`, "success");
          return;
        }
      }
    }
    toast("Invalid coupon code", "error");
  };

  if (lines.length === 0) {
    return (
      <Section className="py-16 animate-fade-up">
        <EmptyState
          title="Your cart is empty"
          hint="Browse the menu and add your favourites to get started."
          action={<Link to="/menu" className="inline-flex rounded-full btn-hero px-5 py-2 text-sm font-medium">Browse menu</Link>}
        />
      </Section>
    );
  }

  return (
    <Section className="py-10 animate-fade-up">
      <h1 className="font-display text-4xl mb-6">Your cart</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <div className="space-y-3">
          {lines.map((l) => (
            <div key={l.id} className="flex gap-4 items-center rounded-xl bg-card border border-border p-3">
              <img src={l.image} alt={l.name} className="w-20 h-20 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{l.name}</h3>
                <p className="text-sm text-muted-foreground">{inr(l.price)} each</p>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-border p-1">
                <button className="p-1 rounded-full hover:bg-muted" onClick={() => setQty(l.id, l.quantity - 1)} aria-label="Decrease"><Minus size={14} /></button>
                <span className="w-6 text-center text-sm font-medium">{l.quantity}</span>
                <button className="p-1 rounded-full hover:bg-muted" onClick={() => setQty(l.id, l.quantity + 1)} aria-label="Increase"><Plus size={14} /></button>
              </div>
              <div className="w-24 text-right font-semibold">{inr(l.price * l.quantity)}</div>
              <button onClick={() => remove(l.id)} className="p-2 text-destructive hover:bg-destructive/10 rounded-full" aria-label="Remove"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>

        <aside className="rounded-xl bg-card border border-border p-5 h-fit sticky top-24 shadow-sm">
          <h3 className="font-display text-xl mb-4">Order summary</h3>
          <div className="space-y-2 text-sm">
            <Row label="Subtotal" value={inr(subtotal)} />
            {coupon && (
              <Row label={`Discount (${coupon.code})`} value={"-" + inr(discountAmt)} accent="success" />
            )}
            <Row label="GST (5%)" value={inr(tax)} />
            <Row label="Delivery" value={delivery === 0 ? "FREE" : inr(delivery)} />
            <div className="border-t border-border my-2" />
            <Row label="Total" value={inr(total)} bold />
          </div>

          <div className="mt-5">
            {coupon ? (
              <button
                onClick={() => { setCoupon(null); toast("Coupon removed"); }}
                className="w-full text-sm text-destructive border border-destructive/40 rounded-md py-2 hover:bg-destructive/10"
              >Remove coupon</button>
            ) : (
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" className="w-full pl-8 pr-2 py-2 rounded-md bg-background border border-border text-sm" />
                </div>
                <button onClick={applyCoupon} className="px-3 py-2 rounded-md btn-gold text-sm font-semibold">Apply</button>
              </div>
            )}
            <p className="text-[11px] text-muted-foreground mt-2">Try WELCOME10, TELUGU20 or BIRYANI15</p>
          </div>

          <button
            onClick={() => router.navigate({ to: "/checkout" })}
            className="w-full mt-5 rounded-full btn-hero py-3 font-medium"
          >
            Proceed to checkout
          </button>
        </aside>
      </div>
    </Section>
  );
}

function Row({ label, value, bold, accent }: { label: string; value: string; bold?: boolean; accent?: "success" }) {
  return (
    <div className={"flex justify-between " + (bold ? "text-base font-semibold" : "text-muted-foreground")}>
      <span>{label}</span>
      <span className={accent === "success" ? "text-success" : bold ? "text-primary" : ""}>{value}</span>
    </div>
  );
}
