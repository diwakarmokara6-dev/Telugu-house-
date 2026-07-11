// Small UI atoms used across the app.
import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground text-sm">
      <Loader2 className="animate-spin" size={16} />
      {label ?? "Loading..."}
    </div>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="text-center py-16 rounded-xl border border-dashed border-border bg-card">
      <h3 className="font-display text-xl text-foreground">{title}</h3>
      {hint && <p className="text-sm text-muted-foreground mt-2">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={"mx-auto max-w-7xl px-4 sm:px-6 " + className}>{children}</section>;
}

export function Badge({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "gold" | "primary" | "success" | "destructive" }) {
  const map = {
    muted: "bg-muted text-muted-foreground",
    gold: "btn-gold",
    primary: "bg-primary text-primary-foreground",
    success: "bg-success text-success-foreground",
    destructive: "bg-destructive text-destructive-foreground",
  } as const;
  return (
    <span className={"inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold " + map[tone]}>
      {children}
    </span>
  );
}

export function Confirm({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4" onClick={onCancel}>
      <div
        className="bg-card text-card-foreground rounded-xl shadow-warm border border-border max-w-sm w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-lg">{title}</h3>
        {description && <p className="text-sm text-muted-foreground mt-2">{description}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onCancel} className="px-3 py-1.5 rounded-md border border-border text-sm">Cancel</button>
          <button onClick={onConfirm} className="px-3 py-1.5 rounded-md bg-destructive text-destructive-foreground text-sm">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
