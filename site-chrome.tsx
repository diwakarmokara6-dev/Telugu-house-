// Site chrome shared by all pages.
import { Link, useRouter } from "@tanstack/react-router";
import { Menu, Moon, ShoppingCart, Sun, User as UserIcon, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { useTheme } from "@/lib/theme-context";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/orders", label: "My Orders" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const { theme, toggle } = useTheme();
  const { count } = useCart();
  const { user, isAdmin, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 backdrop-blur border-b border-border bg-background/85">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center gap-4 h-16">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-primary">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full btn-gold text-sm">TH</span>
          <span className="hidden sm:inline">TELUGU HOUSE</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 ml-6 text-sm font-medium">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-foreground/80 hover:text-primary transition-colors"
              activeProps={{ className: "text-primary" }}
            >
              {n.label}
            </Link>
          ))}
          {isAdmin && (
            <Link to="/admin" className="text-gold hover:opacity-80" activeProps={{ className: "opacity-100" }}>
              Admin
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <button
            aria-label="Toggle theme"
            onClick={toggle}
            className="rounded-full p-2 hover:bg-muted transition-colors"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link to="/cart" className="relative rounded-full p-2 hover:bg-muted transition-colors" aria-label="Cart">
            <ShoppingCart size={18} />
            {count > 0 && (
              <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold grid place-items-center">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/profile" className="rounded-full p-2 hover:bg-muted" aria-label="Profile">
                <UserIcon size={18} />
              </Link>
              <button
                onClick={async () => {
                  await logout();
                  router.navigate({ to: "/" });
                }}
                className="text-sm px-3 py-1.5 rounded-md border border-border hover:bg-muted"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/auth" className="hidden sm:inline-flex text-sm px-3 py-1.5 rounded-md btn-hero">
              Sign in
            </Link>
          )}

          <button
            className="md:hidden rounded-full p-2 hover:bg-muted"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-2">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block py-2 text-sm text-foreground/80"
            >
              {n.label}
            </Link>
          ))}
          {isAdmin && (
            <Link to="/admin" onClick={() => setOpen(false)} className="block py-2 text-sm text-gold">
              Admin
            </Link>
          )}
          {user ? (
            <>
              <Link to="/profile" onClick={() => setOpen(false)} className="block py-2 text-sm">Profile</Link>
              <button
                className="block py-2 text-sm text-destructive"
                onClick={async () => { await logout(); setOpen(false); router.navigate({ to: "/" }); }}
              >Logout</button>
            </>
          ) : (
            <Link to="/auth" onClick={() => setOpen(false)} className="block py-2 text-sm text-primary">Sign in</Link>
          )}
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-display text-xl text-primary">TELUGU HOUSE</h3>
          <p className="text-sm text-muted-foreground mt-2">
            Authentic Andhra & Telangana cuisine, cooked with love and delivered hot.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Explore</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/menu" className="hover:text-primary">Menu</Link></li>
            <li><Link to="/about" className="hover:text-primary">About</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Account</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/auth" className="hover:text-primary">Sign in</Link></li>
            <li><Link to="/orders" className="hover:text-primary">My orders</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Contact</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>+91 90000 12345</li>
            <li>hello@teluguhouse.in</li>
            <li>Hyderabad, Telangana</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} TELUGU HOUSE. All rights reserved.
      </div>
    </footer>
  );
}
