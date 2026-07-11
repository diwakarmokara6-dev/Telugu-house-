import { createFileRoute, Link } from "@tanstack/react-router";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Check, Clock } from "lucide-react";
import { Section, Spinner } from "@/components/ui-kit";
import { firebaseConfigured, getDb } from "@/lib/firebase";
import { useAuth } from "@/lib/auth-context";
import { ORDER_STATUSES, type OrderDoc } from "@/lib/types";
import { inr } from "@/lib/format";
import { StatusBadge } from "./orders.index";

export const Route = createFileRoute("/orders/$orderId")({
  head: () => ({ meta: [{ title: "Track order — TELUGU HOUSE" }] }),
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { orderId } = Route.useParams();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<OrderDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseConfigured) { setLoading(false); return; }
    const db = getDb()!;
    const unsub = onSnapshot(doc(db, "orders", orderId), (snap) => {
      if (snap.exists()) setOrder({ id: snap.id, ...(snap.data() as Omit<OrderDoc, "id">) });
      else setOrder(null);
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, [orderId]);

  if (authLoading || loading) return <Spinner />;
  if (!order) return (
    <Section className="py-16 text-center">
      <h1 className="font-display text-3xl">Order not found</h1>
      <Link to="/orders" className="inline-flex mt-4 rounded-full btn-hero px-5 py-2 text-sm">Back to orders</Link>
    </Section>
  );
  // Security: only owner or admin can view. Admin check happens on admin routes; here restrict to owner.
  if (user && order.customerId !== user.uid) {
    return (
      <Section className="py-16 text-center">
        <h1 className="font-display text-3xl">Not authorized</h1>
        <p className="text-muted-foreground mt-2">You can only view your own orders.</p>
      </Section>
    );
  }

  const activeIdx = ORDER_STATUSES.indexOf(order.orderStatus);

  return (
    <Section className="py-10 animate-fade-up">
      <div className="flex items-center gap-3 flex-wrap">
        <h1 className="font-display text-4xl">Order #{order.id?.slice(0, 6).toUpperCase()}</h1>
        <StatusBadge status={order.orderStatus} />
      </div>

      {order.orderStatus !== "Cancelled" && (
        <div className="mt-8 grid grid-cols-5 gap-2">
          {ORDER_STATUSES.filter((s) => s !== "Cancelled").map((s, i) => {
            const done = i <= activeIdx;
            return (
              <div key={s} className="text-center">
                <div className={"mx-auto h-8 w-8 rounded-full grid place-items-center " + (done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  {done ? <Check size={16} /> : <Clock size={14} />}
                </div>
                <div className="text-[11px] mt-1 font-medium">{s}</div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="rounded-xl bg-card border border-border p-5">
          <h3 className="font-display text-xl">Items</h3>
          <ul className="mt-3 divide-y divide-border">
            {order.items.map((i) => (
              <li key={i.id} className="py-2 flex justify-between text-sm">
                <span>{i.name} × {i.quantity}</span>
                <span className="text-muted-foreground">{inr(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 text-sm space-y-1">
            <Row label="Subtotal" value={inr(order.subtotal)} />
            {order.discount > 0 && <Row label={`Discount (${order.couponCode})`} value={"-" + inr(order.discount)} success />}
            <Row label="GST" value={inr(order.tax)} />
            <Row label="Delivery" value={order.deliveryFee === 0 ? "FREE" : inr(order.deliveryFee)} />
            <Row label="Total" value={inr(order.total)} bold />
          </div>
        </div>
        <div className="rounded-xl bg-card border border-border p-5 space-y-3 text-sm h-fit">
          <h3 className="font-display text-xl">Delivery</h3>
          <Row label="Name" value={order.customerName} />
          <Row label="Phone" value={order.phone} />
          <Row label="Address" value={order.address} />
          {order.instructions && <Row label="Instructions" value={order.instructions} />}
          <Row label="Payment" value={`${order.paymentMethod} · ${order.paymentStatus}`} />
        </div>
      </div>
    </Section>
  );
}

function Row({ label, value, bold, success }: { label: string; value: string; bold?: boolean; success?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className={(bold ? "font-semibold text-primary " : "") + (success ? "text-success " : "") + "text-right"}>{value}</span>
    </div>
  );
}
