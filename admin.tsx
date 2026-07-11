import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { BarChart3, ClipboardList, Home, UtensilsCrossed, Users } from "lucide-react";
import { Section, Spinner } from "@/components/ui-kit";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — TELUGU HOUSE" }] }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Dashboard", icon: Home },
  { to: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/customers", label: "Customers", icon: Users },
] as const;

function AdminLayout() {
  const { user, isAdmin, loading, profile } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (loading) return <Spinner />;
  if (!user) {
    return (
      <Section className="py-16 text-center">
        <BarChart3 className="mx-auto text-primary" />
        <h1 className="font-display text-3xl mt-3">Admin sign-in required</h1>
        <p className="text-muted-foreground mt-2">Please sign in with an admin account.</p>
        <Link to="/auth" className="inline-flex mt-4 rounded-full btn-hero px-5 py-2 text-sm">Sign in</Link>
      </Section>
    );
  }
  if (!isAdmin) {
    return (
      <Section className="py-16 text-center">
        <h1 className="font-display text-3xl">Not authorized</h1>
        <p className="text-muted-foreground mt-2">
          Your account ({profile?.email}) isn't an admin. See README on how to grant admin access
          (set <code>role: "admin"</code> in your Firestore <code>users/{'{'}uid{'}'}</code> doc).
        </p>
      </Section>
    );
  }

  return (
    <Section className="py-8 animate-fade-up">
      <div className="grid md:grid-cols-[220px_1fr] gap-6">
        <aside className="rounded-xl bg-card border border-border p-3 h-fit md:sticky md:top-24">
          <div className="text-xs uppercase tracking-wider text-muted-foreground px-2 py-1">Admin</div>
          <nav className="mt-2 space-y-1">
            {NAV.map((n) => {
              const active = n.to === "/admin" ? pathname === "/admin" : pathname.startsWith(n.to);
              const Icon = n.icon;
              return (
                <Link key={n.to} to={n.to} className={"flex items-center gap-2 rounded-md px-3 py-2 text-sm " + (active ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>
                  <Icon size={16} /> {n.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </Section>
  );
}
