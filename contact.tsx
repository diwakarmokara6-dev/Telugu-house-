import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { z } from "zod";
import { Mail, MapPin, Phone } from "lucide-react";
import { Section } from "@/components/ui-kit";
import { useToast } from "@/lib/toast";
import { firebaseConfigured, getDb } from "@/lib/firebase";

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(120),
  message: z.string().trim().min(5).max(600),
});

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact TELUGU HOUSE" },
      { name: "description", content: "Get in touch with TELUGU HOUSE — orders, catering, feedback and directions." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) return toast(parsed.error.issues[0].message, "error");
    setBusy(true);
    try {
      if (firebaseConfigured) {
        const db = getDb()!;
        await addDoc(collection(db, "messages"), { ...parsed.data, createdAt: serverTimestamp() });
      }
      setForm({ name: "", email: "", message: "" });
      toast("Message sent — we'll be in touch!", "success");
    } catch {
      toast("Could not send message. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section className="py-12 animate-fade-up">
      <h1 className="font-display text-5xl text-primary">Get in touch</h1>
      <p className="text-muted-foreground mt-2 max-w-xl">
        Have a question about an order, catering enquiry or feedback? We'd love to hear from you.
      </p>
      <div className="mt-10 grid md:grid-cols-2 gap-8">
        <form onSubmit={submit} className="rounded-xl bg-card border border-border p-6 space-y-3">
          <label className="block text-sm">
            <span className="font-medium">Name</span>
            <input className="mt-1 w-full rounded-md bg-background border border-border px-3 py-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Email</span>
            <input type="email" className="mt-1 w-full rounded-md bg-background border border-border px-3 py-2" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Message</span>
            <textarea className="mt-1 w-full rounded-md bg-background border border-border px-3 py-2 min-h-[120px]" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </label>
          <button disabled={busy} className="w-full rounded-full btn-hero py-2.5 font-medium disabled:opacity-60">
            {busy ? "Sending..." : "Send message"}
          </button>
        </form>
        <div className="space-y-4">
          <div className="rounded-xl bg-card border border-border p-6 space-y-3 text-sm">
            <div className="flex items-start gap-3"><MapPin className="text-primary" size={18} /> Road No. 12, Banjara Hills, Hyderabad 500034</div>
            <div className="flex items-start gap-3"><Phone className="text-primary" size={18} /> +91 90000 12345</div>
            <div className="flex items-start gap-3"><Mail className="text-primary" size={18} /> hello@teluguhouse.in</div>
          </div>
          <div className="rounded-xl overflow-hidden border border-border h-64">
            <iframe title="Map" src="https://www.google.com/maps?q=Banjara+Hills,+Hyderabad&output=embed" className="w-full h-full" loading="lazy" />
          </div>
        </div>
      </div>
    </Section>
  );
}
