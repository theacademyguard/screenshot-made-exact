import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  ExternalLink,
  HeartHandshake,
  LayoutDashboard,
  Menu,
  Settings,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

import { AdminProvider, useAdmin } from "@/components/admin/store";
import { adminInput } from "@/components/admin/ui";
import { Logo } from "@/components/site/Logo";
import { pageHead } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => pageHead("Administration", "Academy Guards administration area.", true),
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/recruitment", label: "Recruitment Applications", icon: UserPlus, exact: false },
  {
    to: "/admin/regularization",
    label: "Personnel Regularization",
    icon: ClipboardCheck,
    exact: false,
  },
  { to: "/admin/volunteers", label: "Camp Volunteers", icon: HeartHandshake, exact: false },
  { to: "/admin/personnel", label: "Personnel Directory", icon: Users, exact: false },
  { to: "/admin/branches", label: "Branches & Units", icon: Building2, exact: false },
  { to: "/admin/reports", label: "Reports & Analytics", icon: BarChart3, exact: false },
  { to: "/admin/settings", label: "Settings", icon: Settings, exact: false },
] as const;

function Shell() {
  const { role, session, loading, authError, signIn, signOut, resetPassword, dataError } =
    useAdmin();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [recovery, setRecovery] = useState(false);

  if (!loading && !session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted px-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!recovery) void signIn(email, password);
          }}
          className="w-full max-w-md border border-border border-t-4 border-t-primary bg-card p-6 sm:p-8"
        >
          <Logo className="h-16" priority />
          <h1 className="mt-5 text-2xl font-extrabold text-primary">Administration sign-in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Use an authorised Academy Guards administrator account.
          </p>
          <label className="mt-6 block text-sm font-semibold text-foreground" htmlFor="admin-email">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={`${adminInput} mt-1.5 w-full`}
          />
          {!recovery && (
            <>
              <label
                className="mt-4 block text-sm font-semibold text-foreground"
                htmlFor="admin-password"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${adminInput} mt-1.5 w-full`}
              />
            </>
          )}
          {authError && (
            <p
              role="alert"
              className="mt-4 border-l-4 border-destructive bg-muted p-3 text-sm text-destructive"
            >
              {authError}
            </p>
          )}
          {recovery ? (
            <button
              type="button"
              onClick={() => void resetPassword(email)}
              className="mt-6 inline-flex min-h-10 w-full items-center justify-center bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Send recovery link
            </button>
          ) : (
            <button
              type="submit"
              className="mt-6 inline-flex min-h-10 w-full items-center justify-center bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              Sign in
            </button>
          )}
          <button
            type="button"
            onClick={() => setRecovery((value) => !value)}
            className="mt-4 text-sm font-semibold text-primary hover:underline"
          >
            {recovery ? "Back to sign-in" : "Forgot password?"}
          </button>
        </form>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted text-sm text-muted-foreground">
        Loading administration data…
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-muted lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[272px] flex-col bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen",
          open ? "flex" : "hidden",
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-sidebar-border px-5 py-4">
          <div className="flex items-center gap-3">
            <Logo className="h-11" priority />
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.16em]">Academy Guards</p>
              <p className="text-[11px] text-sidebar-foreground/60">Administration</p>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label="Administration" className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: n.exact }}
              className="flex items-center gap-3 border-l-2 border-transparent px-3 py-2.5 text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{
                className:
                  "border-l-sidebar-primary! bg-sidebar-accent font-semibold text-sidebar-accent-foreground!",
              }}
            >
              <n.icon className="size-4 shrink-0" aria-hidden />
              {n.label}
            </Link>
          ))}
        </nav>
        <Link
          to="/"
          className="flex items-center gap-2 border-t border-sidebar-border px-5 py-4 text-xs text-sidebar-foreground/70 hover:text-sidebar-foreground"
        >
          <ExternalLink className="size-3.5" aria-hidden /> View public website
        </Link>
      </aside>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-navy-deep/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="min-w-0">
        {dataError && (
          <div
            role="alert"
            className="border-b border-warning/40 bg-warning/10 px-4 py-2 text-xs font-medium text-foreground sm:px-8"
          >
            {dataError}
          </div>
        )}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-background px-4 py-3 sm:px-8">
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center border border-border lg:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" />
          </button>
          <p className="hidden text-sm font-semibold text-primary lg:block">Personnel Management</p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="hidden sm:inline">{role}</span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="border border-border px-3 py-2 font-semibold text-primary"
            >
              Sign out
            </button>
          </div>
        </header>
        <main className="p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function AdminLayout() {
  return (
    <AdminProvider>
      <Shell />
    </AdminProvider>
  );
}
