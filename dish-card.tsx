// Menu item card, reused on Home and Menu pages.
import { Plus, Star } from "lucide-react";
import type { MenuItem } from "@/lib/types";
import { inr } from "@/lib/format";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/lib/toast";
import { Badge } from "./ui-kit";

export function DishCard({ item }: { item: MenuItem }) {
  const { add } = useCart();
  const { toast } = useToast();

  return (
    <article className="group rounded-xl overflow-hidden bg-card border border-border shadow-sm hover:shadow-warm transition-shadow flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-2 left-2 flex gap-1">
          <Badge tone="gold">{item.category}</Badge>
          {!item.available && <Badge tone="destructive">Sold out</Badge>}
        </div>
        <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-background/90 backdrop-blur px-2 py-0.5 text-xs font-semibold">
          <Star size={12} className="fill-gold text-gold" /> {item.rating.toFixed(1)}
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-display text-lg leading-tight">{item.name}</h3>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
        <div className="mt-auto pt-4 flex items-center justify-between">
          <span className="font-semibold text-primary">{inr(item.price)}</span>
          <button
            disabled={!item.available}
            onClick={() => { add(item); toast(`${item.name} added to cart`, "success"); }}
            className="inline-flex items-center gap-1 rounded-full btn-hero px-3 py-1.5 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus size={14} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
