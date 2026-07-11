import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { Search } from "lucide-react";
import { firebaseConfigured, getDb } from "@/lib/firebase";
import type { OrderDoc, UserDoc } from "@/lib/types";
import { inr } from "@/lib/format";
import { Spinner, Badge } from "@/components/ui-kit";

export const Route = createFileRoute("/admin/customers")({
  component: AdminCustomers,
});

function AdminCustomers() {
  const [users, setUsers] = useState<UserDoc[]>([]);
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<UserDoc | null>(null);
  const [selectedOrders, setSelectedOrders] = useState<OrderDoc[]>([]);

  useEffect(() => {
    if (!firebaseConfigured) { setLoading(false); return; }
    const db = getDb()!;
    const unsubU = onSnapshot(collection(db, "users"), (s) => {
      setUsers(s.docs.map((d) => d.data() as UserDoc));
      setLoading(false);
    });
    const unsubO = onSnapshot(collection(db, "orders"), (s) => {
      setOrders(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderDoc, "id">) })));
    });
    return () => { unsubU(); unsubO(); };
  }, []);

  useEffect(() => {
    if (!selected || !firebaseConfigured) return;
    const db = getDb()!;
    const unsub = onSnapshot(
      query(collection(db, "orders"), where("customerId", "==", selected.uid), orderBy("createdAt", "desc")),
      (s) => setSelectedOrders(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderDoc, "id">) }))),
    );
    return () => unsub();
  }, [selected]);

  const stats = useMemo(() => {
    const map = new Map<string, { count: number; spent: number }>();
    for (const o of orders) {
      const cur = map.get(o.customerId) ?? { count: 0, spent: 0 };
      cur.count++;
      cur.spent += o.total;
      map.set(o.customerId, cur);
    }
    return map;
  }, [orders]);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return users;
    return users.filter((u) =>
      u.name.toLowerCase().includes(t) || u.email.toLowerCase().includes(t) || (u.phone ?? "").includes(t),
    );
  }, [users, q]);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Customers</h1>
      <div className="relative max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers..." className="pl-8 pr-3 py-2 w-full rounded-md bg-card border border-border text-sm" />
      </div>
      <div className="rounded-xl bg-card border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left">
            <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Orders</th><th className="p-3">Spent</th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No customers yet.</td></tr>}
            {filtered.map((u) => {
              const s = stats.get(u.uid);
              return (
                <tr key={u.uid} className="border-t border-border cursor-pointer hover:bg-muted/40" onClick={() => setSelected(u)}>
                  <td className="p-3 font-medium">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3"><Badge tone={u.role === "admin" ? "gold" : "muted"}>{u.role}</Badge></td>
                  <td className="p-3">{s?.count ?? 0}</td>
                  <td className="p-3 font-semibold">{inr(s?.spent ?? 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-card rounded-2xl border border-border w-full max-w-lg p-6 max-h-[85vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-xl">{selected.name}</h3>
            <p className="text-sm text-muted-foreground">{selected.email} · {selected.phone ?? "no phone"}</p>
            <h4 className="mt-5 font-semibold text-sm">Order history</h4>
            {selectedOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground mt-2">No orders.</p>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {selectedOrders.map((o) => (
                  <li key={o.id} className="py-2 flex justify-between text-sm">
                    <span>#{o.id?.slice(0, 6).toUpperCase()} · {o.orderStatus}</span>
                    <span className="text-primary font-semibold">{inr(o.total)}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 text-right">
              <button onClick={() => setSelected(null)} className="px-3 py-1.5 rounded-md border border-border text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
