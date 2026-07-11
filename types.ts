// Shared domain types for TELUGU HOUSE.
import type { Timestamp } from "firebase/firestore";

export type Role = "customer" | "admin";

export interface UserDoc {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  createdAt?: Timestamp;
}

export const CATEGORIES = [
  "Veg",
  "Non-Veg",
  "Biryani",
  "Starters",
  "Chinese",
  "South Indian",
  "North Indian",
  "Beverages",
  "Desserts",
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  image: string;
  available: boolean;
  rating: number;
  featured?: boolean;
  createdAt?: Timestamp;
}

export interface CartLine {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export type OrderStatus =
  | "Pending"
  | "Accepted"
  | "Preparing"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Accepted",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export type PaymentMethod = "Cash on Delivery" | "UPI" | "Card";

export interface OrderDoc {
  id?: string;
  customerId: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  instructions?: string;
  items: CartLine[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "Pending" | "Paid";
  orderStatus: OrderStatus;
  createdAt?: Timestamp;
}

export interface Review {
  id?: string;
  customerName: string;
  rating: number;
  review: string;
  createdAt?: Timestamp;
}

export interface Coupon {
  id?: string;
  code: string;
  discount: number; // percent 0-100
  expiry: Timestamp;
}
