import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { Search } from "lucide-react";
import { firebaseConfigured, getDb } from "@/lib/firebase";
import { ORDER_STATUSES, type OrderDoc, type OrderStatus } from "@/lib/types";
import { inr } from "@/lib/format";
import { Spinner } from "@/components/ui-kit";
import { StatusBadge } from "./orders.index";
import { useToast } from "@/lib/toast";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrders,
});

function AdminOrders() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<OrderDoc[]>([]);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<OrderStatus | "All">("All");
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    if (!firebaseConfigured) { setLoading(false); return; }
    const db = getDb()!;
    const unsub = onSnapshot(query(collection(db, "orders"), orderBy("createdAt", "desc")), (s) => {
      setOrders(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderDoc, "id">) })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== "All" && o.orderStatus !== filter) return false;
      if (!t) return true;
      return (
        o.customerName.toLowerCase().includes(t) ||
        o.phone.includes(t) ||
        (o.id ?? "").toLowerCase().includes(t)
      );
    });
  }, [orders, q, filter]);

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  const update = async (id: string, status: OrderStatus) => {
    const db = getDb()!;
    await updateDoc(doc(db, "orders", id), { orderStatus: status });
    toast(`Order marked ${status}`, "success");
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Orders</h1>
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search name, phone, id..." className="pl-8 pr-3 py-2 rounded-md bg-card border border-border text-sm" />
        </div>
        <select value={filter} onChange={(e) => { setFilter(e.target.value as OrderStatus | "All"); setPage(1); }} className="rounded-md bg-card border border-border px-3 py-2 text-sm">
          <option value="All">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="ml-auto text-sm text-muted-foreground">{filtered.length} orders</span>
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/60 text-left">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3">Update</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No orders match.</td></tr>}
              {paged.map((o) => (
                <tr key={o.id} className="border-t border-border align-top">
                  <td className="p-3">
                    <div className="font-mono text-xs">#{o.id?.slice(0, 6).toUpperCase()}</div>
                    <div className="text-xs text-muted-foreground">{o.createdAt?.toDate?.().toLocaleString?.() ?? ""}</div>
                    <div className="text-xs text-muted-foreground mt-1">{o.items.length} items</div>
                  </td>
                  <td className="p-3">
                    <div className="font-medium">{o.customerName}</div>
                    <div className="text-xs text-muted-foreground">{o.phone}</div>
                    <div className="text-xs text-muted-foreground line-clamp-2 max-w-[240px]">{o.address}</div>
                  </td>
                  <td className="p-3 font-semibold">{inr(o.total)}<div className="text-xs font-normal text-muted-foreground">{o.paymentMethod}</div></td>
                  <td className="p-3"><StatusBadge status={o.orderStatus} /></td>
                  <td className="p-3">
                    <select value={o.orderStatus} onChange={(e) => update(o.id!, e.target.value as OrderStatus)} className="rounded-md bg-background border border-border px-2 py-1 text-xs">
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2 pt-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 rounded border border-border text-sm disabled:opacity-40">Prev</button>
          <span className="text-sm px-2 py-1">{page} / {pages}</span>
          <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="px-3 py-1 rounded border border-border text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
