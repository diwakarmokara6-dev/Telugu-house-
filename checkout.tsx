import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { z } from "zod";
import { Section } from "@/components/ui-kit";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/lib/toast";
import { firebaseConfigured, getDb } from "@/lib/firebase";
import { DELIVERY_FEE, TAX_RATE, inr } from "@/lib/format";
import type { OrderDoc, PaymentMethod } from "@/lib/types";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — TELUGU HOUSE" }] }),
  component: CheckoutPage,
});

// Validation schema — every field enforced.
const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60),
  phone: z.string().trim().regex(/^[0-9+\-\s()]{7,15}$/, "Enter a valid phone number"),
  address: z.string().trim().min(10, "Please enter your full address").max(300),
  instructions: z.string().trim().max(300).optional(),
  paymentMethod: z.enum(["Cash on Delivery", "UPI", "Card"]),
});

function CheckoutPage() {
  const { lines, subtotal, clear } = useCart();
  const { user, profile, configured } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    instructions: "",
    paymentMethod: "Cash on Delivery" as PaymentMethod,
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (profile) setForm((f) => ({ ...f, name: profile.name, phone: profile.phone ?? "" }));
  }, [profile]);

  // Read the coupon applied on the cart page.
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  useEffect(() => {
    const raw = sessionStorage.getItem("th_coupon");
    if (raw) setCoupon(JSON.parse(raw));
  }, []);

  useEffect(() => {
    if (lines.length === 0) router.navigate({ to: "/cart" });
  }, [lines.length, router]);

  const discountAmt = coupon ? Math.round((subtotal * coupon.discount) / 100) : 0;
  const taxedBase = Math.max(0, subtotal - discountAmt);
  const tax = Math.round(taxedBase * TAX_RATE);
  const delivery = subtotal > 499 ? 0 : DELIVERY_FEE;
  const total = taxedBase + tax + delivery;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast("Please sign in to place an order", "error");
      router.navigate({ to: "/auth", search: { next: "/checkout" } });
      return;
    }
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const iss of parsed.error.issues) errs[iss.path[0] as string] = iss.message;
      setErrors(errs);
      return;
    }
    setErrors({});
    if (!configured) {
      toast("Backend not configured — cannot save orders yet", "error");
      return;
    }
    const db = getDb()!;
    setSubmitting(true);
    try {
      const order: Omit<OrderDoc, "id" | "createdAt"> = {
        customerId: user.uid,
        customerName: parsed.data.name,
        email: user.email ?? "",
        phone: parsed.data.phone,
        address: parsed.data.address,
        instructions: parsed.data.instructions,
        items: lines,
        subtotal,
        discount: discountAmt,
        couponCode: coupon?.code,
        deliveryFee: delivery,
        tax,
        total,
        paymentMethod: parsed.data.paymentMethod,
        paymentStatus: "Pending",
        orderStatus: "Pending",
      };
      const ref = await addDoc(collection(db, "orders"), { ...order, createdAt: serverTimestamp() });
      clear();
      sessionStorage.removeItem("th_coupon");
      toast("Order placed! Track it below.", "success");
      router.navigate({ to: "/orders/$orderId", params: { orderId: ref.id } });
    } catch (err) {
      console.error(err);
      toast("Could not place order. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section className="py-10 animate-fade-up">
      <h1 className="font-display text-4xl mb-6">Checkout</h1>
      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        <form onSubmit={submit} className="space-y-4 rounded-xl bg-card border border-border p-6">
          {!user && (
            <div className="text-sm rounded-md bg-gold/20 border border-gold/40 p-3">
              You must <Link to="/auth" search={{ next: "/checkout" }} className="text-primary font-semibold underline">sign in</Link> to place an order.
            </div>
          )}
          <Field label="Full name" error={errors.name}>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Phone number" error={errors.phone}>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91..." />
          </Field>
          <Field label="Delivery address" error={errors.address}>
            <textarea className="input min-h-[90px]" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Flat, building, street, city, pincode" />
          </Field>
          <Field label="Delivery instructions (optional)" error={errors.instructions}>
            <textarea className="input" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} placeholder="e.g. Ring the bell twice, leave at door" />
          </Field>
          <Field label="Payment method" error={errors.paymentMethod}>
            <div className="grid grid-cols-3 gap-2">
              {(["Cash on Delivery", "UPI", "Card"] as PaymentMethod[]).map((m) => (
                <label key={m} className={
                  "cursor-pointer rounded-md border p-3 text-center text-sm font-medium transition " +
                  (form.paymentMethod === m ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted")
                }>
                  <input type="radio" name="pm" className="sr-only" checked={form.paymentMethod === m} onChange={() => setForm({ ...form, paymentMethod: m })} />
                  {m}
                </label>
              ))}
            </div>
          </Field>
          <button disabled={submitting} className="w-full rounded-full btn-hero py-3 font-medium disabled:opacity-60">
            {submitting ? "Placing order..." : `Pay ${inr(total)} & place order`}
          </button>
        </form>

        <aside className="rounded-xl bg-card border border-border p-5 h-fit shadow-sm">
          <h3 className="font-display text-xl mb-4">Summary</h3>
          <ul className="space-y-2 text-sm max-h-64 overflow-auto pr-1">
            {lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-3">
                <span className="truncate">{l.name} × {l.quantity}</span>
                <span className="text-muted-foreground">{inr(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-border pt-3 space-y-1 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
            {coupon && <div className="flex justify-between text-success"><span>Discount ({coupon.code})</span><span>-{inr(discountAmt)}</span></div>}
            <div className="flex justify-between text-muted-foreground"><span>GST</span><span>{inr(tax)}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Delivery</span><span>{delivery === 0 ? "FREE" : inr(delivery)}</span></div>
            <div className="flex justify-between font-semibold text-primary pt-2 border-t border-border"><span>Total</span><span>{inr(total)}</span></div>
          </div>
        </aside>
      </div>
      <style>{`.input{width:100%;padding:.6rem .75rem;border-radius:.5rem;background:var(--color-background);border:1px solid var(--color-border);font-size:.9rem;outline:none}.input:focus{box-shadow:0 0 0 2px var(--color-ring)}`}</style>
    </Section>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1">{children}</div>
      {error && <span className="text-xs text-destructive mt-1 block">{error}</span>}
    </label>
  );
}
