import { createFileRoute, Link } from "@tanstack/react-router";
import { collection, onSnapshot, orderBy, query, limit } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ClipboardList, IndianRupee, ShoppingBag, UsersRound } from "lucide-react";
import { firebaseConfigured, getDb } from "@/lib/firebase";
import type { OrderDoc, UserDoc } from "@/lib/types";
import { inr } from "@/lib/format";
import { Spinner, Badge } from "@/components/ui-kit";
import { StatusBadge } from "./orders.index";
import { SEED_MENU } from "@/lib/seed-data";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [users, setUsers] = useState<UserDoc[]>([]);
  const [menuCount, setMenuCount] = useState<number>(SEED_MENU.length);
  const [loading, setLoading] = useState(firebaseConfigured);

  useEffect(() => {
    if (!firebaseConfigured) return;
    const db = getDb();
    if (!db) return;
    const unsubOrders = onSnapshot(query(collection(db, "orders"), orderBy("createdAt", "desc")), (s) => {
      setOrders(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderDoc, "id">) })));
      setLoading(false);
    });
    const unsubUsers = onSnapshot(collection(db, "users"), (s) => {
      setUsers(s.docs.map((d) => d.data() as UserDoc));
    });
    const unsubMenu = onSnapshot(collection(db, "menu"), (s) => {
      if (!s.empty) setMenuCount(s.size);
    });
    return () => { unsubOrders(); unsubUsers(); unsubMenu(); };
  }, []);

  if (loading) return <Spinner />;

  const revenue = orders.filter((o) => o.orderStatus === "Delivered").reduce((s, o) => s + o.total, 0);
  const pending = orders.filter((o) => ["Pending", "Accepted", "Preparing"].includes(o.orderStatus)).length;
  const delivered = orders.filter((o) => o.orderStatus === "Delivered").length;

  // Simple 7-day sales chart
  const now = Date.now();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now - (6 - i) * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    return { key, label, total: 0 };
  });
  for (const o of orders) {
    const created = o.createdAt?.toDate?.();
    if (!created) continue;
    const key = created.toISOString().slice(0, 10);
    const bucket = days.find((d) => d.key === key);
    if (bucket) bucket.total += o.total;
  }
  const max = Math.max(1, ...days.map((d) => d.total));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat icon={<ShoppingBag />} label="Total orders" value={String(orders.length)} />
        <Stat icon={<IndianRupee />} label="Revenue" value={inr(revenue)} />
        <Stat icon={<UsersRound />} label="Customers" value={String(users.length)} />
        <Stat icon={<ClipboardList />} label="Menu items" value={String(menuCount)} />
      </div>

      <div className="grid md:grid-cols-3 gap-3">
        <div className="rounded-xl bg-card border border-border p-4"><div className="text-xs text-muted-foreground">Pending</div><div className="font-display text-2xl">{pending}</div></div>
        <div className="rounded-xl bg-card border border-border p-4"><div className="text-xs text-muted-foreground">Delivered</div><div className="font-display text-2xl">{delivered}</div></div>
        <div className="rounded-xl bg-card border border-border p-4"><div className="text-xs text-muted-foreground">Cancelled</div><div className="font-display text-2xl">{orders.filter(o=>o.orderStatus==="Cancelled").length}</div></div>
      </div>

      <div className="rounded-xl bg-card border border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl">Sales — last 7 days</h2>
          <Badge tone="gold">{inr(days.reduce((s, d) => s + d.total, 0))}</Badge>
        </div>
        <div className="flex items-end gap-2 h-40">
          {days.map((d) => (
            <div key={d.key} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full rounded-t-md bg-gradient-to-t from-primary to-accent" style={{ height: `${(d.total / max) * 100}%`, minHeight: 4 }} />
              <div className="text-[10px] text-muted-foreground">{d.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm text-primary">View all</Link>
        </div>
        <div className="divide-y divide-border">
          {orders.slice(0, 6).map((o) => (
            <div key={o.id} className="py-2 flex items-center gap-3 text-sm">
              <span className="font-mono text-xs">#{o.id?.slice(0, 6).toUpperCase()}</span>
              <span className="flex-1 truncate">{o.customerName}</span>
              <StatusBadge status={o.orderStatus} />
              <span className="w-20 text-right font-semibold">{inr(o.total)}</span>
            </div>
          ))}
          {orders.length === 0 && <div className="text-sm text-muted-foreground py-3">No orders yet.</div>}
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-card border border-border p-4">
      <div className="flex items-center gap-2 text-primary">{icon}<span className="text-xs uppercase text-muted-foreground tracking-wide">{label}</span></div>
      <div className="font-display text-2xl mt-1">{value}</div>
    </div>
  );
}
