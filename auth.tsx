import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Section } from "@/components/ui-kit";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/lib/toast";

const searchSchema = z.object({ next: z.string().optional().default("/") });

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Sign in — TELUGU HOUSE" }] }),
  component: AuthPage,
});

function AuthPage() {
  const { signIn, signUp, forgot, configured } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const search = Route.useSearch();

  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) return toast("Firebase not configured. Add your keys to .env — see README.", "error");
    setBusy(true);
    try {
      if (mode === "signin") {
        await signIn(form.email, form.password);
        toast("Welcome back!", "success");
        router.navigate({ to: search.next || "/" });
      } else if (mode === "signup") {
        if (form.password.length < 6) throw new Error("Password must be at least 6 characters");
        await signUp(form.name, form.email, form.password, form.phone);
        toast("Account created!", "success");
        router.navigate({ to: search.next || "/" });
      } else {
        await forgot(form.email);
        toast("Password reset email sent", "success");
        setMode("signin");
      }
    } catch (err) {
      toast((err as Error).message || "Something went wrong", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section className="py-12 max-w-md animate-fade-up">
      <div className="rounded-2xl bg-card border border-border p-8 shadow-warm">
        <h1 className="font-display text-3xl text-primary text-center">
          {mode === "signin" ? "Welcome back" : mode === "signup" ? "Create account" : "Reset password"}
        </h1>
        <p className="text-sm text-muted-foreground text-center mt-1">
          {mode === "signin" ? "Sign in to continue ordering." : mode === "signup" ? "Join TELUGU HOUSE — it's free." : "We'll email you a reset link."}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "signup" && (
            <>
              <Input label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
              <Input label="Phone (optional)" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            </>
          )}
          <Input type="email" label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
          {mode !== "forgot" && (
            <Input type="password" label="Password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />
          )}
          <button disabled={busy} className="w-full rounded-full btn-hero py-2.5 font-medium disabled:opacity-60">
            {busy ? "Please wait..." : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
          </button>
        </form>

        <div className="mt-5 text-center text-sm space-y-1">
          {mode === "signin" && (
            <>
              <button onClick={() => setMode("forgot")} className="text-primary hover:underline">Forgot password?</button>
              <div>New here? <button onClick={() => setMode("signup")} className="text-primary hover:underline">Create an account</button></div>
            </>
          )}
          {mode === "signup" && (
            <div>Already have an account? <button onClick={() => setMode("signin")} className="text-primary hover:underline">Sign in</button></div>
          )}
          {mode === "forgot" && (
            <button onClick={() => setMode("signin")} className="text-primary hover:underline">Back to sign in</button>
          )}
        </div>

        {!configured && (
          <div className="mt-6 text-xs rounded-md bg-gold/20 border border-gold/40 p-3">
            Firebase isn't configured yet. Add your keys in <code>.env</code>. See <Link to="/" className="underline">README</Link>.
          </div>
        )}
      </div>
    </Section>
  );
}

function Input({ label, value, onChange, type = "text", required }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md bg-background border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </label>
  );
}
