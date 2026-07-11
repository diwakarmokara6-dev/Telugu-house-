// Seed menu data. Used both as the initial catalog and for the admin "Seed menu"
// action which writes these into the Firestore `menu` collection.
import type { Category, MenuItem, Review } from "./types";

type SeedItem = Omit<MenuItem, "id"> & { id: string };

const img = (q: string) =>
  `https://images.unsplash.com/${q}?auto=format&fit=crop&w=800&q=70`;

export const SEED_MENU: SeedItem[] = [
  { id: "hyderabadi-chicken-biryani", name: "Hyderabadi Chicken Biryani", description: "Long-grain basmati layered with marinated chicken, saffron, mint & fried onions.", category: "Biryani", price: 320, image: img("photo-1563379091339-03b21ab4a4f8"), available: true, rating: 4.8, featured: true },
  { id: "mutton-biryani", name: "Mutton Dum Biryani", description: "Slow-cooked mutton in fragrant basmati, sealed with dough for the perfect dum.", category: "Biryani", price: 420, image: img("photo-1633945274405-b6c8069047b0"), available: true, rating: 4.7, featured: true },
  { id: "veg-biryani", name: "Veg Biryani", description: "Colorful vegetables in aromatic basmati with whole spices.", category: "Biryani", price: 240, image: img("photo-1596797038530-2c107229654b"), available: true, rating: 4.4 },
  { id: "chicken-65", name: "Chicken 65", description: "Fiery Andhra-style deep-fried chicken tossed with curry leaves and chilies.", category: "Starters", price: 260, image: img("photo-1626082927389-6cd097cdc6ec"), available: true, rating: 4.6, featured: true },
  { id: "gobi-manchurian", name: "Gobi Manchurian", description: "Crispy cauliflower wok-tossed in tangy Indo-Chinese sauce.", category: "Chinese", price: 220, image: img("photo-1585032226651-759b368d7246"), available: true, rating: 4.3 },
  { id: "chicken-manchurian", name: "Chicken Manchurian", description: "Crispy chicken in a bold garlic-soy-chili gravy.", category: "Chinese", price: 280, image: img("photo-1585032226651-759b368d7246"), available: true, rating: 4.4 },
  { id: "paneer-butter-masala", name: "Paneer Butter Masala", description: "Cottage cheese cubes in a silky tomato-cashew gravy.", category: "North Indian", price: 260, image: img("photo-1631452180519-c014fe946bc7"), available: true, rating: 4.5 },
  { id: "butter-naan", name: "Butter Naan", description: "Tandoor-baked naan brushed with white butter.", category: "North Indian", price: 60, image: img("photo-1601050690597-df0568f70950"), available: true, rating: 4.6 },
  { id: "masala-dosa", name: "Masala Dosa", description: "Crispy rice-lentil crepe with spiced potato filling. Served with sambar & chutney.", category: "South Indian", price: 140, image: img("photo-1668236543090-82eba5ee5976"), available: true, rating: 4.7, featured: true },
  { id: "idli-sambar", name: "Idli Sambar (3 pcs)", description: "Steamed rice cakes with hot sambar and coconut chutney.", category: "South Indian", price: 110, image: img("photo-1589301760014-d929f3979dbc"), available: true, rating: 4.5 },
  { id: "veg-thali", name: "Andhra Veg Thali", description: "Rice, dal, sambar, rasam, 2 curries, papad, pickle and sweet.", category: "Veg", price: 220, image: img("photo-1567337710282-00832b415979"), available: true, rating: 4.6 },
  { id: "chicken-curry", name: "Andhra Chicken Curry", description: "Fiery country-style chicken curry with roasted spices.", category: "Non-Veg", price: 280, image: img("photo-1603894584373-5ac82b2ae398"), available: true, rating: 4.7 },
  { id: "mango-lassi", name: "Mango Lassi", description: "Chilled yogurt smoothie blended with sweet Alphonso mango.", category: "Beverages", price: 90, image: img("photo-1626200419199-391ae4be7a41"), available: true, rating: 4.6 },
  { id: "filter-coffee", name: "Filter Coffee", description: "Freshly brewed south-Indian filter coffee, frothy and strong.", category: "Beverages", price: 60, image: img("photo-1509785307050-d4066910ec1e"), available: true, rating: 4.5 },
  { id: "gulab-jamun", name: "Gulab Jamun (2 pcs)", description: "Warm milk dumplings soaked in cardamom sugar syrup.", category: "Desserts", price: 80, image: img("photo-1601303516534-bd0d1d81be15"), available: true, rating: 4.7 },
  { id: "double-ka-meetha", name: "Double Ka Meetha", description: "Hyderabadi bread pudding with saffron and dry fruits.", category: "Desserts", price: 120, image: img("photo-1571877227200-a0d98ea607e9"), available: true, rating: 4.5 },
];

export const SEED_REVIEWS: Omit<Review, "createdAt">[] = [
  { customerName: "Ananya S.", rating: 5, review: "The Hyderabadi biryani is the real deal. Portions are generous and delivery was fast." },
  { customerName: "Ravi K.", rating: 5, review: "Chicken 65 was smoking hot and spicy — reminded me of home. Highly recommended!" },
  { customerName: "Meera P.", rating: 4, review: "Loved the masala dosa and filter coffee combo. Will order again." },
  { customerName: "Vikram J.", rating: 5, review: "Best mutton biryani in the city. The dum flavor is unbeatable." },
];

export const CATEGORY_HERO: Record<Category, string> = {
  Veg: img("photo-1512621776951-a57141f2eefd"),
  "Non-Veg": img("photo-1603894584373-5ac82b2ae398"),
  Biryani: img("photo-1563379091339-03b21ab4a4f8"),
  Starters: img("photo-1626082927389-6cd097cdc6ec"),
  Chinese: img("photo-1585032226651-759b368d7246"),
  "South Indian": img("photo-1668236543090-82eba5ee5976"),
  "North Indian": img("photo-1631452180519-c014fe946bc7"),
  Beverages: img("photo-1626200419199-391ae4be7a41"),
  Desserts: img("photo-1601303516534-bd0d1d81be15"),
};
