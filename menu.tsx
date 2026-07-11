import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Section, Spinner, EmptyState } from "@/components/ui-kit";
import { DishCard } from "@/components/dish-card";
import { useMenu } from "@/lib/use-menu";
import { CATEGORIES, type Category } from "@/lib/types";
import { z } from "zod";

// Search params for shareable menu links: ?cat=Biryani&q=chicken&sort=popular
const searchSchema = z.object({
  q: z.string().optional().default(""),
  cat: z.enum(["All", ...CATEGORIES]).optional().default("All"),
  sort: z.enum(["popular", "price-asc", "price-desc", "rating"]).optional().default("popular"),
});

export const Route = createFileRoute("/menu")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Menu — TELUGU HOUSE" },
      { name: "description", content: "Browse the full TELUGU HOUSE menu: biryani, curries, chinese, tiffins, beverages, desserts and more." },
      { property: "og:title", content: "Menu — TELUGU HOUSE" },
      { property: "og:description", content: "Biryani, curries, chinese, tiffins and desserts." },
    ],
  }),
  component: MenuPage,
});

function MenuPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { items, loading } = useMenu();

  const [q, setQ] = useState(search.q);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let out = items.filter((i) => {
      if (search.cat !== "All" && i.category !== search.cat) return false;
      if (term && !(i.name.toLowerCase().includes(term) || i.description.toLowerCase().includes(term))) return false;
      return true;
    });
    switch (search.sort) {
      case "price-asc": out = [...out].sort((a, b) => a.price - b.price); break;
      case "price-desc": out = [...out].sort((a, b) => b.price - a.price); break;
      case "rating": out = [...out].sort((a, b) => b.rating - a.rating); break;
      default: out = [...out].sort((a, b) => Number(b.available) - Number(a.available));
    }
    return out;
  }, [items, q, search.cat, search.sort]);

  const setCat = (cat: Category | "All") =>
    navigate({ search: { ...search, cat } });
  const setSort = (sort: typeof search.sort) =>
    navigate({ search: { ...search, sort } });

  return (
    <Section className="py-10 animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-4xl">Our Menu</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} dishes ready to order</p>
        </div>
        <div className="flex gap-2 items-center">
          <div className="relative flex-1 md:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); navigate({ search: { ...search, q: e.target.value } }); }}
              placeholder="Search dishes..."
              className="w-full pl-9 pr-3 py-2 rounded-full bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select
            value={search.sort}
            onChange={(e) => setSort(e.target.value as typeof search.sort)}
            className="rounded-full bg-card border border-border px-3 py-2 text-sm"
          >
            <option value="popular">Popular</option>
            <option value="rating">Top rated</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
          </select>
        </div>
      </div>

      {/* Category chips */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 -mx-2 px-2">
        {(["All", ...CATEGORIES] as const).map((c) => {
          const active = search.cat === c;
          return (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={
                "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium border transition " +
                (active
                  ? "bg-primary text-primary-foreground border-primary shadow-warm"
                  : "bg-card text-foreground/80 border-border hover:bg-muted")
              }
            >
              {c}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {loading ? (
          <Spinner label="Loading menu..." />
        ) : filtered.length === 0 ? (
          <EmptyState title="No dishes match your filters" hint="Try clearing the search or picking a different category." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((i) => <DishCard key={i.id} item={i} />)}
          </div>
        )}
      </div>
    </Section>
  );
}
