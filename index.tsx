import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, MapPin, Phone, Star, Truck } from "lucide-react";
import { useMemo } from "react";
import { Section } from "@/components/ui-kit";
import { DishCard } from "@/components/dish-card";
import { useMenu } from "@/lib/use-menu";
import { CATEGORIES } from "@/lib/types";
import { CATEGORY_HERO, SEED_REVIEWS } from "@/lib/seed-data";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TELUGU HOUSE — Authentic Andhra & Telangana Cuisine, Delivered Hot" },
      { name: "description", content: "Order Hyderabadi biryani, Andhra curries, dosas, Chinese, desserts and more from TELUGU HOUSE. Fresh, spicy and delivered to your door." },
      { property: "og:title", content: "TELUGU HOUSE — Authentic Andhra & Telangana Cuisine" },
      { property: "og:description", content: "Hyderabadi biryani, Andhra curries, dosas and more, delivered hot." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { items } = useMenu();
  const featured = useMemo(() => items.filter((i) => i.featured).slice(0, 6), [items]);
  const popular = useMemo(() => [...items].sort((a, b) => b.rating - a.rating).slice(0, 4), [items]);

  return (
    <div className="animate-fade-up">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src={hero} alt="Andhra feast" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/70 to-background/30" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-24 md:py-36">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-gold/20 text-foreground px-3 py-1 text-xs font-semibold">
              <Star size={12} className="fill-gold text-gold" /> Rated 4.8 by 2,400+ diners
            </span>
            <h1 className="font-display text-5xl md:text-7xl font-bold mt-4 text-foreground leading-[1.05]">
              Taste of <span className="text-primary">Telugu</span> tradition.
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-lg">
              Slow-cooked biryanis, fiery Andhra curries and crisp dosas — cooked fresh and
              delivered hot to your doorstep.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu" className="inline-flex items-center gap-2 rounded-full btn-hero px-6 py-3 font-medium">
                Order now <ArrowRight size={16} />
              </Link>
              <Link to="/about" className="inline-flex items-center rounded-full border border-border bg-background/70 backdrop-blur px-6 py-3 font-medium hover:bg-muted">
                Our story
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md text-sm">
              <Stat icon={<Truck size={16} />} label="Free delivery" hint="Orders over ₹499" />
              <Stat icon={<Clock size={16} />} label="30 min" hint="Avg. delivery" />
              <Stat icon={<Star size={16} />} label="4.8 / 5" hint="Diner rating" />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <Section className="py-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-3xl">Explore by category</h2>
            <p className="text-muted-foreground text-sm mt-1">From biryani to beverages — pick your craving.</p>
          </div>
          <Link to="/menu" className="text-sm text-primary font-medium inline-flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              to="/menu"
              search={{ q: "", cat: c, sort: "popular" }}
              className="group relative rounded-xl overflow-hidden aspect-square border border-border shadow-sm hover:shadow-warm transition"
            >
              <img src={CATEGORY_HERO[c]} alt={c} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute bottom-3 left-3 font-display text-lg text-white">{c}</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* Featured */}
      <Section className="py-8">
        <h2 className="font-display text-3xl mb-6">Chef's featured</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featured.map((i) => <DishCard key={i.id} item={i} />)}
        </div>
      </Section>

      {/* Popular */}
      <Section className="py-16">
        <h2 className="font-display text-3xl mb-6">Most popular</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popular.map((i) => <DishCard key={i.id} item={i} />)}
        </div>
      </Section>

      {/* About */}
      <Section className="py-16">
        <div className="grid md:grid-cols-2 gap-10 items-center bg-spice rounded-3xl p-8 md:p-12 border border-border">
          <div>
            <h2 className="font-display text-4xl">A taste of home, since 2008.</h2>
            <p className="mt-4 text-muted-foreground">
              TELUGU HOUSE was born in the by-lanes of old Hyderabad, where our founders'
              grandmother would slow-cook mutton biryani over charcoal for the entire family.
              Today we bring that same recipe — and the same warmth — to your plate.
            </p>
            <p className="mt-3 text-muted-foreground">
              Every dish is hand-prepared with freshly ground spices, farm-fresh vegetables and
              hand-picked meats. No shortcuts. No compromises.
            </p>
            <Link to="/about" className="inline-flex items-center gap-2 mt-6 text-primary font-medium">
              Read our story <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl overflow-hidden aspect-square"><img loading="lazy" src="https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=600&q=70" alt="Thali" className="w-full h-full object-cover" /></div>
            <div className="rounded-xl overflow-hidden aspect-square mt-8"><img loading="lazy" src="https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=70" alt="Idli" className="w-full h-full object-cover" /></div>
            <div className="rounded-xl overflow-hidden aspect-square"><img loading="lazy" src="https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=70" alt="Chicken 65" className="w-full h-full object-cover" /></div>
            <div className="rounded-xl overflow-hidden aspect-square mt-8"><img loading="lazy" src="https://images.unsplash.com/photo-1626200419199-391ae4be7a41?auto=format&fit=crop&w=600&q=70" alt="Mango lassi" className="w-full h-full object-cover" /></div>
          </div>
        </div>
      </Section>

      {/* Reviews */}
      <Section className="py-16">
        <h2 className="font-display text-3xl mb-6">What diners say</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SEED_REVIEWS.map((r) => (
            <div key={r.customerName} className="rounded-xl bg-card border border-border p-5 shadow-sm">
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} size={14} className="fill-gold text-gold" />
                ))}
              </div>
              <p className="text-sm text-foreground/90">"{r.review}"</p>
              <p className="text-xs text-muted-foreground mt-3 font-semibold">{r.customerName}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Contact + Map */}
      <Section className="py-16">
        <div className="grid md:grid-cols-2 gap-8 items-stretch">
          <div className="rounded-2xl bg-card border border-border p-8 shadow-sm">
            <h2 className="font-display text-3xl">Visit us</h2>
            <p className="text-muted-foreground text-sm mt-2">Dine in or takeaway — we're open 7 days a week.</p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-start gap-3"><MapPin className="text-primary" size={18} /> Road No. 12, Banjara Hills, Hyderabad 500034</li>
              <li className="flex items-start gap-3"><Phone className="text-primary" size={18} /> +91 90000 12345</li>
              <li className="flex items-start gap-3"><Clock className="text-primary" size={18} /> 11:00 AM – 11:00 PM daily</li>
            </ul>
            <Link to="/contact" className="inline-flex items-center gap-2 mt-6 rounded-full btn-hero px-5 py-2.5 text-sm font-medium">
              Get in touch <ArrowRight size={14} />
            </Link>
          </div>
          <div className="rounded-2xl overflow-hidden border border-border shadow-sm min-h-[300px]">
            <iframe
              title="TELUGU HOUSE location"
              src="https://www.google.com/maps?q=Banjara+Hills,+Hyderabad&output=embed"
              className="w-full h-full min-h-[300px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </Section>
    </div>
  );
}

function Stat({ icon, label, hint }: { icon: React.ReactNode; label: string; hint: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/70 backdrop-blur px-3 py-2">
      <div className="flex items-center gap-2 text-primary">{icon}<span className="font-semibold text-foreground text-sm">{label}</span></div>
      <div className="text-[11px] text-muted-foreground mt-0.5">{hint}</div>
    </div>
  );
}
