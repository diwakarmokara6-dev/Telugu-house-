import { createFileRoute, Link } from "@tanstack/react-router";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { EmptyState, Section, Spinner, Badge } from "@/components/ui-kit";
import { useAuth } from "@/lib/auth-context";
import { firebaseConfigured, getDb } from "@/lib/firebase";
import type { OrderDoc } from "@/lib/types";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/orders/")({
  head: () => ({ meta: [{ title: "My Orders — TELUGU HOUSE" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !firebaseConfigured) { setLoading(false); return; }
    const db = getDb()!;
    const q = query(
      collection(db, "orders"),
      where("customerId", "==", user.uid),
      orderBy("createdAt", "desc"),
    );
    const unsub = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderDoc, "id">) })));
      setLoading(false);
    }, () => setLoading(false));
    return () => unsub();
  }, [user]);

  if (authLoading || loading) return <Spinner />;
  if (!user) {
    return (
      <Section className="py-16">
        <EmptyState title="Sign in to view your orders" action={<Link to="/auth" className="inline-flex rounded-full btn-hero px-5 py-2 text-sm">Sign in</Link>} />
      </Section>
    );
  }

  return (
    <Section className="py-10 animate-fade-up">
      <h1 className="font-display text-4xl mb-6">My orders</h1>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" hint="Browse the menu and place your first order." action={<Link to="/menu" className="inline-flex rounded-full btn-hero px-5 py-2 text-sm">Browse menu</Link>} />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link key={o.id} to="/orders/$orderId" params={{ orderId: o.id! }} className="flex items-center gap-4 rounded-xl bg-card border border-border p-4 hover:shadow-warm transition">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold truncate">#{o.id?.slice(0, 6).toUpperCase()}</span>
                  <StatusBadge status={o.orderStatus} />
                </div>
                <p className="text-xs text-muted-foreground mt-1 truncate">
                  {o.items.length} items · {o.items.map((i) => i.name).slice(0, 3).join(", ")}
                </p>
              </div>
              <div className="text-right">
                <div className="font-semibold text-primary">{inr(o.total)}</div>
                <div className="text-xs text-muted-foreground">{o.paymentMethod}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Section>
  );
}

export function StatusBadge({ status }: { status: OrderDoc["orderStatus"] }) {
  const tone =
    status === "Delivered" ? "success" :
    status === "Cancelled" ? "destructive" :
    status === "Out for Delivery" ? "gold" :
    status === "Pending" ? "muted" : "primary";
  return <Badge tone={tone as never}>{status}</Badge>;
}
