import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { pathways, site } from "@/lib/site";
import { Logo } from "./Logo";

const navLink =
  "text-[12px] font-semibold uppercase tracking-[0.12em] text-foreground/75 transition-colors hover:text-brand-red";
const activeNav = { className: "text-brand-red" };

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const personnelActive = pathname.startsWith("/personnel") || pathname === "/application-status";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="bg-navy-deep text-primary-foreground">
        <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-4 px-4 py-2 text-[11px] sm:px-6 lg:px-10">
          <span className="hidden truncate italic text-primary-foreground/80 md:block">
            {site.motto}
          </span>
          <div className="flex items-center gap-5">
            <a href={site.phoneHref} className="flex items-center gap-1.5 hover:underline">
              <Phone className="size-3.5" aria-hidden /> {site.phone}
            </a>
            <a
              href={`mailto:${site.email}`}
              className="hidden items-center gap-1.5 hover:underline sm:flex"
            >
              <Mail className="size-3.5" aria-hidden /> {site.email}
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
        <Link to="/" className="flex min-w-0 items-center gap-3" onClick={close}>
          <Logo className="h-11 shrink-0" priority />
          <span className="min-w-0">
            <span className="block truncate font-heading text-base font-extrabold uppercase tracking-[0.15em] text-primary sm:text-lg">
              Academy Guards
            </span>
            <span className="mt-0.5 hidden text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:block">
              Discipline · Service · Humanity
            </span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-5 xl:flex">
          <Link to="/" className={navLink} activeProps={activeNav} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/about" className={navLink} activeProps={activeNav}>
            About Us
          </Link>
          <Link to="/services" className={navLink} activeProps={activeNav}>
            Services
          </Link>
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={personnelMenuOpen}
              onClick={() => setPersonnelMenuOpen((value) => !value)}
              className={`${navLink} flex items-center gap-1 outline-hidden focus-visible:text-brand-red ${personnelActive || personnelMenuOpen ? "text-brand-red" : ""}`}
            >
              Personnel &amp; Applications
              <ChevronDown className={`size-4 transition-transform ${personnelMenuOpen ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {personnelMenuOpen && (
              <div
                role="menu"
                aria-label="Personnel and application forms"
                className="absolute left-0 top-full z-50 mt-3 w-72 border border-border bg-background p-2 shadow-xl"
              >
                {pathways.map((p) => (
                  <Link
                    key={p.key}
                    to={p.to}
                    role="menuitem"
                    onClick={close}
                    className="block px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted hover:text-brand-red"
                    activeProps={{ className: "bg-muted text-brand-red" }}
                  >
                    {p.title}
                  </Link>
                ))}
                <div className="my-1 border-t border-border" />
                <Link
                  to="/personnel"
                  role="menuitem"
                  onClick={close}
                  className="block px-4 py-3 text-sm text-muted-foreground hover:bg-muted hover:text-brand-red"
                >
                  Overview of all pathways
                </Link>
                <Link
                  to="/application-status"
                  role="menuitem"
                  onClick={close}
                  className="block px-4 py-3 text-sm text-muted-foreground hover:bg-muted hover:text-brand-red"
                >
                  Check application status
                </Link>
              </div>
            )}
          </div>
          <Link to="/contact" className={navLink} activeProps={activeNav}>
            Contact Us
          </Link>
        </nav>

        <Link
          to="/contact"
          className="hidden items-center gap-2 bg-brand-red px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-red-foreground transition-colors hover:bg-brand-red/90 xl:inline-flex"
        >
          Request support <ArrowUpRight className="size-4" aria-hidden />
        </Link>

        <button
          type="button"
          className="inline-flex size-10 shrink-0 items-center justify-center border border-border text-primary lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-site-navigation"
          aria-label="Mobile"
          className="border-t border-border bg-background xl:hidden"
        >
          <div className="mx-auto flex max-w-[88rem] flex-col px-4 py-2 sm:px-6 lg:px-10">
            <Link
              to="/"
              onClick={close}
              className={`${navLink} py-3`}
              activeProps={activeNav}
              activeOptions={{ exact: true }}
            >
              Home
            </Link>
            <Link to="/about" onClick={close} className={`${navLink} py-3`} activeProps={activeNav}>
              About Us
            </Link>
            <Link
              to="/services"
              onClick={close}
              className={`${navLink} py-3`}
              activeProps={activeNav}
            >
              Services
            </Link>
            <Link
              to="/personnel"
              onClick={close}
              className={`${navLink} py-3`}
              activeProps={activeNav}
            >
              Personnel &amp; Applications
            </Link>
            <div className="mb-1 ml-1 flex flex-col border-l-2 border-brand-red pl-4">
              {pathways.map((p) => (
                <Link
                  key={p.key}
                  to={p.to}
                  onClick={close}
                  className="py-2 text-sm font-medium text-foreground/80"
                  activeProps={{ className: "text-brand-red" }}
                >
                  {p.title}
                </Link>
              ))}
              <Link
                to="/application-status"
                onClick={close}
                className="py-2 text-sm font-semibold text-primary"
                activeProps={{ className: "text-brand-red" }}
              >
                Check application status
              </Link>
            </div>
            <Link
              to="/contact"
              onClick={close}
              className={`${navLink} py-3`}
              activeProps={activeNav}
            >
              Contact Us
            </Link>
            <Link
              to="/contact"
              onClick={close}
              className="mt-2 inline-flex items-center justify-center bg-brand-red px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-brand-red-foreground"
              activeProps={{ className: "bg-primary" }}
            >
              Request support
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

const footLink = "text-sm text-primary-foreground/75 hover:text-primary-foreground hover:underline";

function SiteFooter() {
  return (
    <footer className="bg-navy-deep text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3">
            <Logo className="h-16" />
            <span className="text-base font-extrabold uppercase tracking-[0.18em]">
              Academy Guards
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary-foreground/75">
            {site.intro}
          </p>
          <p className="mt-4 max-w-xs border-l-2 border-brand-red pl-3 text-sm italic text-primary-foreground/90">
            {site.motto}
          </p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-primary-foreground/60">
            Navigation
          </h2>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link to="/" className={footLink}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className={footLink}>
                About Us
              </Link>
            </li>
            <li>
              <Link to="/services" className={footLink}>
                Services
              </Link>
            </li>
            <li>
              <Link to="/application-status" className={footLink}>
                Check application status
              </Link>
            </li>
            <li>
              <Link to="/contact" className={footLink}>
                Contact Us
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-primary-foreground/60">
            Personnel &amp; Applications
          </h2>
          <ul className="mt-4 space-y-2.5">
            {pathways.map((p) => (
              <li key={p.key}>
                <Link to={p.to} className={footLink}>
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-primary-foreground/60">
            Official Contact
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-primary-foreground/85">
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0" aria-hidden />
              <a href={site.phoneHref} className="hover:underline">
                {site.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0" aria-hidden />
              <a href={`mailto:${site.email}`} className="break-all hover:underline">
                {site.email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="size-4 shrink-0" aria-hidden />
              {site.location}
            </li>
          </ul>
          <p className="mt-5 text-xs text-primary-foreground/55">
            Official social media channels will be listed here once confirmed.
          </p>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-primary-foreground/60 sm:px-6">
          © 2026 Academy Guards. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="site-shell flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
