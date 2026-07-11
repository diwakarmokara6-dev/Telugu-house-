import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { firebaseConfigured, getDb, getFirebaseStorage } from "@/lib/firebase";
import { CATEGORIES, type Category, type MenuItem } from "@/lib/types";
import { SEED_MENU } from "@/lib/seed-data";
import { inr } from "@/lib/format";
import { Badge, Confirm, Spinner } from "@/components/ui-kit";
import { useToast } from "@/lib/toast";

export const Route = createFileRoute("/admin/menu")({
  component: AdminMenu,
});

type FormState = {
  id?: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  image: string;
  available: boolean;
  rating: number;
  featured: boolean;
};

const empty: FormState = {
  name: "", description: "", category: "Biryani", price: 200, image: "", available: true, rating: 4.5, featured: false,
};

function AdminMenu() {
  const { toast } = useToast();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [form, setForm] = useState<FormState | null>(null);
  const [confirmDel, setConfirmDel] = useState<MenuItem | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!firebaseConfigured) return;
    const db = getDb();
    if (!db) return;
    const unsub = onSnapshot(query(collection(db, "menu"), orderBy("name")), (s) => {
      setItems(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MenuItem, "id">) })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const seed = async () => {
    if (!firebaseConfigured) return toast("Firebase not configured", "error");
    const db = getDb()!;
    const batch = writeBatch(db);
    for (const s of SEED_MENU) {
      const { id, ...rest } = s;
      batch.set(doc(db, "menu", id), { ...rest, createdAt: serverTimestamp() });
    }
    await batch.commit();
    toast("Seed menu written to Firestore", "success");
  };

  const save = async () => {
    if (!form) return;
    if (!firebaseConfigured) return toast("Firebase not configured", "error");
    const db = getDb()!;
    const payload = { ...form } as Omit<MenuItem, "id"> & { id?: string };
    delete payload.id;
    try {
      if (form.id) {
        await updateDoc(doc(db, "menu", form.id), payload);
        toast("Item updated", "success");
      } else {
        await addDoc(collection(db, "menu"), { ...payload, createdAt: serverTimestamp() });
        toast("Item added", "success");
      }
      setForm(null);
    } catch (e) {
      console.error(e);
      toast("Save failed", "error");
    }
  };

  const uploadImage = async (file: File) => {
    if (!firebaseConfigured) return toast("Firebase not configured", "error");
    const storage = getFirebaseStorage();
    if (!storage) return;
    setUploading(true);
    try {
      const path = `menu/${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
      const ref = storageRef(storage, path);
      await uploadBytes(ref, file);
      const url = await getDownloadURL(ref);
      setForm((f) => (f ? { ...f, image: url } : f));
      toast("Image uploaded", "success");
    } catch (e) {
      console.error(e);
      toast("Upload failed — check Storage rules", "error");
    } finally {
      setUploading(false);
    }
  };

  const toggleAvail = async (item: MenuItem) => {
    const db = getDb()!;
    await updateDoc(doc(db, "menu", item.id), { available: !item.available });
  };

  const del = async () => {
    if (!confirmDel) return;
    const db = getDb()!;
    await deleteDoc(doc(db, "menu", confirmDel.id));
    setConfirmDel(null);
    toast("Item deleted", "success");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="font-display text-3xl">Menu management</h1>
        <div className="flex gap-2">
          <button onClick={seed} className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted">Seed sample menu</button>
          <button onClick={() => setForm(empty)} className="inline-flex items-center gap-1 rounded-md btn-hero px-3 py-1.5 text-sm"><Plus size={14} /> Add item</button>
        </div>
      </div>

      {loading ? <Spinner /> : (
        <div className="rounded-xl bg-card border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-left">
                <tr>
                  <th className="p-3">Item</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Available</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 && (
                  <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">No items yet. Click "Seed sample menu" to get started.</td></tr>
                )}
                {items.map((i) => (
                  <tr key={i.id} className="border-t border-border">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {i.image ? <img src={i.image} alt="" className="w-10 h-10 rounded object-cover" /> : <div className="w-10 h-10 rounded bg-muted" />}
                        <div><div className="font-medium">{i.name}</div><div className="text-xs text-muted-foreground line-clamp-1">{i.description}</div></div>
                      </div>
                    </td>
                    <td className="p-3"><Badge>{i.category}</Badge></td>
                    <td className="p-3 font-semibold">{inr(i.price)}</td>
                    <td className="p-3">
                      <button onClick={() => toggleAvail(i)} className={"text-xs rounded-full px-2.5 py-0.5 font-semibold " + (i.available ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground")}>
                        {i.available ? "Available" : "Sold out"}
                      </button>
                    </td>
                    <td className="p-3 text-right">
                      <button onClick={() => setForm({ ...i, featured: !!i.featured })} className="p-2 rounded hover:bg-muted" aria-label="Edit"><Pencil size={14} /></button>
                      <button onClick={() => setConfirmDel(i)} className="p-2 rounded hover:bg-destructive/10 text-destructive" aria-label="Delete"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {form && (
        <div className="fixed inset-0 bg-black/50 z-50 grid place-items-center p-4" onClick={() => setForm(null)}>
          <div className="bg-card rounded-2xl border border-border w-full max-w-lg p-6 max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-xl">{form.id ? "Edit item" : "Add item"}</h3>
            <div className="mt-4 space-y-3 text-sm">
              <F label="Name"><input className="in" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></F>
              <F label="Description"><textarea className="in min-h-[80px]" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></F>
              <div className="grid grid-cols-2 gap-3">
                <F label="Category">
                  <select className="in" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </F>
                <F label="Price (₹)"><input type="number" className="in" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></F>
                <F label="Rating"><input type="number" step="0.1" min="0" max="5" className="in" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} /></F>
                <F label="Featured?">
                  <select className="in" value={form.featured ? "y" : "n"} onChange={(e) => setForm({ ...form, featured: e.target.value === "y" })}>
                    <option value="n">No</option><option value="y">Yes</option>
                  </select>
                </F>
              </div>
              <F label="Image URL"><input className="in" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></F>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer rounded-md border border-border px-3 py-2 hover:bg-muted">
                <Upload size={14} /> {uploading ? "Uploading..." : "Upload image to Firebase Storage"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f); }} />
              </label>
              {form.image && <img src={form.image} alt="" className="w-full h-40 object-cover rounded-md" />}
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /> Available
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setForm(null)} className="px-3 py-1.5 rounded-md border border-border text-sm">Cancel</button>
              <button onClick={save} className="px-3 py-1.5 rounded-md btn-hero text-sm">Save</button>
            </div>
          </div>
        </div>
      )}

      <Confirm open={!!confirmDel} title={`Delete ${confirmDel?.name}?`} description="This cannot be undone." confirmLabel="Delete" onConfirm={del} onCancel={() => setConfirmDel(null)} />
      <style>{`.in{width:100%;padding:.5rem .6rem;border-radius:.4rem;background:var(--color-background);border:1px solid var(--color-border);font-size:.85rem;outline:none}.in:focus{box-shadow:0 0 0 2px var(--color-ring)}`}</style>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="font-medium">{label}</span><div className="mt-1">{children}</div></label>;
}
