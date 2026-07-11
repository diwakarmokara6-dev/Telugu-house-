# TELUGU HOUSE

A complete restaurant ordering website — customer site + admin dashboard — built with **TanStack Start (React 19)**, **Tailwind CSS v4**, and **Firebase** (Auth, Firestore, Storage, Hosting).

## Features

**Customer**
- Home with hero, featured dishes, categories, popular items, about, reviews, contact + Google Map
- Full menu with search, category filter, sort by price/rating
- Cart with quantity controls, coupons (WELCOME10, TELUGU20, BIRYANI15 or Firestore coupons), tax + delivery
- Checkout with validated form (name, phone, address, instructions, payment method)
- Firebase Auth (email/password) — sign in, sign up, forgot password, session persistence
- Profile page, protected
- Real-time order tracking (Pending → Accepted → Preparing → Out for Delivery → Delivered)
- Dark/light theme toggle, mobile-first responsive
- Toast notifications, loading states, empty states, error boundaries

**Admin panel** (`/admin`, admin role required)
- Dashboard: totals, revenue, customers, menu items, pending/delivered/cancelled, 7-day sales chart, recent orders
- Menu CRUD with image upload to Firebase Storage, availability toggle, "Seed sample menu" button
- Orders list with search + status filter + pagination; live status updates
- Customers list with per-customer order history

## 1. Install & run

```bash
bun install
cp .env.example .env      # then fill in the values from Firebase Console
bun run dev
```

## 2. Configure Firebase

1. Create a Firebase project at https://console.firebase.google.com
2. Enable **Authentication → Email/Password**
3. Create **Firestore** in production mode
4. Enable **Storage**
5. Copy your web app config into `.env` (all `VITE_FIREBASE_*` keys)

## 3. Deploy security rules

```bash
npm install -g firebase-tools
firebase login
firebase use --add     # pick your project
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## 4. Make yourself an admin

After you sign up for the first time in the app, open **Firestore → users → {your-uid}** and change `role` from `"customer"` to `"admin"`. Reload — the Admin link appears in the header and `/admin` is unlocked.

Then in `/admin/menu` click **Seed sample menu** to write the 16 starter dishes into Firestore.

## 5. Deploy to Firebase Hosting

Build the SSR-free static output and deploy:

```bash
bun run build
firebase deploy --only hosting
```

> This project is built with TanStack Start. `firebase.json` points to `.output/public`. If you prefer a different host (Vercel, Netlify, Cloudflare), TanStack Start supports them out of the box — Firebase Hosting only serves the static/SSR output.

## Project structure

```
src/
├── assets/               # hero image
├── components/
│   ├── site-chrome.tsx   # Header + Footer
│   ├── dish-card.tsx
│   └── ui-kit.tsx        # Spinner, EmptyState, Badge, Confirm
├── lib/
│   ├── firebase.ts       # SDK init (env-driven, browser-guarded)
│   ├── auth-context.tsx  # useAuth() — user, profile, role, signIn/Up/Out
│   ├── cart-context.tsx  # localStorage-backed cart
│   ├── theme-context.tsx # dark/light toggle
│   ├── toast.tsx         # tiny toast provider
│   ├── types.ts          # domain types + CATEGORIES + ORDER_STATUSES
│   ├── seed-data.ts      # starter menu + reviews
│   ├── use-menu.ts       # real-time menu subscription
│   └── format.ts         # currency, tax rate, delivery fee
├── routes/
│   ├── __root.tsx
│   ├── index.tsx         # Home
│   ├── menu.tsx          # Menu with filter/search/sort
│   ├── cart.tsx
│   ├── checkout.tsx
│   ├── auth.tsx          # sign in / up / forgot
│   ├── profile.tsx
│   ├── orders.index.tsx  # my orders
│   ├── orders.$orderId.tsx # live tracking
│   ├── about.tsx
│   ├── contact.tsx
│   ├── admin.tsx         # admin layout + guard
│   ├── admin.index.tsx   # dashboard
│   ├── admin.menu.tsx    # CRUD
│   ├── admin.orders.tsx
│   └── admin.customers.tsx
├── styles.css            # Warm-spice design system
└── router.tsx
firestore.rules
storage.rules
firebase.json
```

## Firestore collections

- `users/{uid}` — `{ uid, name, email, phone, role, createdAt }`
- `menu/{id}` — `{ name, description, category, price, image, available, rating, featured, createdAt }`
- `orders/{id}` — `{ customerId, customerName, email, phone, address, instructions, items[], subtotal, discount, couponCode, deliveryFee, tax, total, paymentMethod, paymentStatus, orderStatus, createdAt }`
- `reviews/{id}` — `{ customerName, rating, review, createdAt }`
- `coupons/{id}` — `{ code, discount, expiry }`
- `messages/{id}` — `{ name, email, message, createdAt }` (from Contact form)

## Security highlights (see `firestore.rules`)

- Users can only read/write their own profile; role field is immutable by users.
- Menu is publicly readable; only admins can create/update/delete.
- Orders: customers can create their own and read only their own. Admins can read/update all.
- Storage: only admins can upload menu images (5 MB max, image mime types only).

## Coupons for testing

`WELCOME10` (10% off), `TELUGU20` (20%), `BIRYANI15` (15%) — always work. Or add your own docs to the `coupons` collection with `code`, `discount` (0–100), `expiry` (Timestamp).
