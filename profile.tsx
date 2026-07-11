import { createFileRoute } from "@tanstack/react-router";
import { Section, Spinner } from "@/components/ui-kit";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "My Profile — TELUGU HOUSE" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, profile, loading, logout } = useAuth();

  if (loading) return <Spinner />;
  if (!user) {
    return (
      <Section className="py-16">
        <div className="text-center">
          <h1 className="font-display text-3xl">Please sign in</h1>
          <p className="text-muted-foreground mt-2">You need to be signed in to view your profile.</p>
          <a href="/auth" className="inline-flex mt-4 rounded-full btn-hero px-5 py-2 text-sm">Sign in</a>
        </div>
      </Section>
    );
  }

  return (
    <Section className="py-10 max-w-2xl animate-fade-up">
      <h1 className="font-display text-4xl mb-6">My profile</h1>
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-3 text-sm">
        <Row label="Name" value={profile?.name ?? "—"} />
        <Row label="Email" value={profile?.email ?? user.email ?? "—"} />
        <Row label="Phone" value={profile?.phone ?? "—"} />
        <Row label="Role" value={profile?.role ?? "customer"} />
        <div className="pt-3">
          <button onClick={logout} className="text-sm rounded-md border border-destructive text-destructive px-4 py-2 hover:bg-destructive/10">
            Sign out
          </button>
        </div>
      </div>
    </Section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border last:border-0 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium capitalize">{value}</span>
    </div>
  );
}
