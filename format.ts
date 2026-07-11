// Formatting helpers used across the app.
export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);

export const DELIVERY_FEE = 40;
export const TAX_RATE = 0.05; // 5% GST-style on subtotal
