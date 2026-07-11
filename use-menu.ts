// Hook: subscribes to `menu` collection in real time. Falls back to seed data
// when Firebase is not configured yet, so the UI is always functional.
import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { firebaseConfigured, getDb } from "./firebase";
import type { MenuItem } from "./types";
import { SEED_MENU } from "./seed-data";

export function useMenu() {
  const [items, setItems] = useState<MenuItem[]>(SEED_MENU);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [source, setSource] = useState<"seed" | "firestore">(
    firebaseConfigured ? "seed" : "seed",
  );

  useEffect(() => {
    if (!firebaseConfigured) return;
    const db = getDb();
    if (!db) return;
    const q = query(collection(db, "menu"), orderBy("name"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          // No firestore items yet — keep showing seed data so the site still works.
          setItems(SEED_MENU);
          setSource("seed");
        } else {
          setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MenuItem, "id">) })));
          setSource("firestore");
        }
        setLoading(false);
      },
      () => {
        setItems(SEED_MENU);
        setLoading(false);
      },
    );
    return () => unsub();
  }, []);

  return { items, loading, source };
}
