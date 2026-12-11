import type { ReactNode } from "react";

import type { Status } from "@/lib/admin/data";
import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  Submitted: "border-primary/30 bg-primary/5 text-primary",
  "Under Review": "border-warning/40 bg-warning/10 text-warning",
  "Additional Information Required": "border-brand-red/30 bg-brand-red/5 text-brand-red",
  Approved: "border-success/40 bg-success/10 text-success",
  Rejected: "border-input bg-muted text-muted-foreground",
  Active: "border-success/40 bg-success/10 text-success",
  "On Leave": "border-warning/40 bg-warning/10 text-warning",
  Inactive: "border-input bg-muted text-muted-foreground",
  active: "border-success/40 bg-success/10 text-success",
  inactive: "border-input bg-muted text-muted-foreground",
  suspended: "border-warning/40 bg-warning/10 text-warning",
  discharged: "border-input bg-muted text-muted-foreground",
};

export function StatusBadge({
  status,
}: {
  status:
    | Status
    | "Active"
    | "On Leave"
    | "Inactive"
    | "active"
    | "inactive"
    | "suspended"
    | "discharged";
}) {
  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap border px-2 py-0.5 text-xs font-semibold",
        tone[status],
      )}
    >
      {status === "Additional Information Required" ? "Info Required" : status}
    </span>
  );
}

export function PageTitle({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold text-primary">{title}</h1>
        {children && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="border border-border border-l-4 border-l-primary bg-card p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-extrabold text-primary">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Bars({ rows }: { rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <ul className="space-y-3">
      {rows.map(([label, n]) => (
        <li
          key={label}
          className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_2rem] items-center gap-3 text-sm"
        >
          <span className="truncate text-foreground/80">{label}</span>
          <span className="h-4 bg-secondary">
            <span className="block h-full bg-primary" style={{ width: `${(n / max) * 100}%` }} />
          </span>
          <span className="text-right font-semibold tabular-nums">{n}</span>
        </li>
      ))}
    </ul>
  );
}

export const adminInput =
  "border border-input bg-background px-3 py-2 text-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-ring/30";
