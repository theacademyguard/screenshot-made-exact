import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { BarChart3, Building2, ClipboardCheck, ExternalLink, HeartHandshake, LayoutDashboard, Menu, Settings, UserPlus, Users, X } from "lucide-react";
import { useState } from "react";

import { AdminProvider, useAdmin } from "@/components/admin/store";
import { adminInput } from "@/components/admin/ui";
import { Logo } from "@/components/site/Logo";
import { ROLES, type Role } from "@/lib/admin/data";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Administration", "Academy Guards administration area.", true),
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/recruitment", label: "Recruitment Applications", icon: UserPlus, exact: false },
  { to: "/admin/regularization", label: "Personnel Regularization", icon: ClipboardCheck, exact: false },
  { to: "/admin/volunteers", label: "Camp Volunteers", icon: HeartHandshake, exact: false },
  { to: "/admin/personnel", label: "Personnel Directory", icon: Users, exact: false },
  { to: "/admin/branches", label: "Branches & Units", icon: Building2, exact: false },
  { to: "/admin/reports", label: "Reports & Analytics", icon: BarChart3, exact: false },
  { to: "/admin/settings", label: "Settings", icon: Settings, exact: false },
] as const;

function Shell() {
  const { role, setRole } = useAdmin();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-muted lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <aside className={cn("fixed inset-y-0 left-0 z-50 w-[272px] flex-col bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen", open ? "flex" : "hidden")}>
        <div className="flex items-center justify-between gap-3 border-b border-sidebar-border px-5 py-4">
          <div className="flex items-center gap-3"><Logo className="h-11" priority /><div><p className="text-sm font-extrabold uppercase tracking-[0.16em]">Academy Guards</p><p className="text-[11px] text-sidebar-foreground/60">Administration</p></div></div>
          <button type="button" className="lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X className="size-5" /></button>
        </div>
        <nav aria-label="Administration" className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.exact }}
              className="flex items-center gap-3 border-l-2 border-transparent px-3 py-2.5 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "border-l-sidebar-primary! bg-sidebar-accent font-semibold text-sidebar-accent-foreground!" }}>
              <n.icon className="size-4 shrink-0" aria-hidden />{n.label}
            </Link>
          ))}
        </nav>
        <Link to="/" className="flex items-center gap-2 border-t border-sidebar-border px-5 py-4 text-xs text-sidebar-foreground/70 hover:text-sidebar-foreground"><ExternalLink className="size-3.5" aria-hidden /> View public website</Link>
      </aside>
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-navy-deep/60 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="min-w-0">
        <div className="border-b border-warning/40 bg-warning/10 px-4 py-2 text-xs font-medium text-foreground sm:px-8">
          Preview — every record here is fictional sample data. Administrator sign-in is not yet enabled, and changes are not saved.
        </div>
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-background px-4 py-3 sm:px-8">
          <button type="button" className="inline-flex size-9 items-center justify-center border border-border lg:hidden" aria-label="Open menu" onClick={() => setOpen(true)}><Menu className="size-5" /></button>
          <p className="hidden text-sm font-semibold text-primary lg:block">Personnel Management</p>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="hidden sm:inline">Preview as role</span>
            <select aria-label="Preview as role" value={role} onChange={(e) => setRole(e.target.value as Role)} className={adminInput}>
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
        </header>
        <main className="p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}

function AdminLayout() {
  return <AdminProvider><Shell /></AdminProvider>;
}
