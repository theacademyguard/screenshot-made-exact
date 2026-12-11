import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";

import briefing from "@/assets/guards-briefing.jpg";
import hero from "@/assets/guards-hero.jpg";
import { Button } from "@/components/ui/button";
import { PathwayCards, SectionHeading } from "@/components/site/blocks";
import { Logo } from "@/components/site/Logo";
import { SiteShell } from "@/components/site/SiteShell";
import { pageHead } from "@/lib/seo";
import { services, site, values } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => pageHead("Discipline in Service. Commitment to Protection.", site.intro),
  component: Index,
});

const serviceIcons = [ShieldCheck, CalendarCheck, GraduationCap, Users] as const;

function Index() {
  return (
    <SiteShell>
      <section className="relative isolate overflow-hidden bg-navy-deep text-primary-foreground">
        <img
          src={hero}
          alt="Academy Guards personnel standing at attention"
          width={1792}
          height={1008}
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover object-[70%_20%]"
        />
        <div
          className="absolute inset-0 -z-10 bg-linear-to-r from-navy-deep via-navy-deep/90 to-navy-deep/40"
          aria-hidden
        />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
          <div className="max-w-2xl">
            <Logo className="h-28 sm:h-32" priority />
            <h1 className="mt-8 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
              Discipline in Service.
              <span className="mt-1 block text-primary-foreground/90">
                Commitment to Protection.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
              {site.intro}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="accent">
                <Link to="/services">Explore Our Services</Link>
              </Button>
              <Button asChild size="lg" variant="onDark">
                <Link to="/personnel">Personnel &amp; Applications</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="border-t border-primary-foreground/15 bg-navy-deep/80">
          <p className="mx-auto max-w-7xl px-4 py-4 text-sm italic text-primary-foreground/85 sm:px-6">
            <span className="mr-3 inline-block h-0.5 w-8 bg-brand-red align-middle" aria-hidden />“
            {site.motto}”
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow="About Academy Guards"
            title="An organisation built on order, duty and service"
          >
            Academy Guards is an independently identified security organisation operating in
            Nigeria. Our purpose is to provide responsible security service, to develop disciplined
            personnel, and to help protect people and communities.
          </SectionHeading>
          <Button asChild className="mt-8" variant="outline">
            <Link to="/about">
              More about us <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
        <div className="relative">
          <div
            className="absolute -left-3 -top-3 h-24 w-24 border-l-4 border-t-4 border-brand-red"
            aria-hidden
          />
          <img
            src={briefing}
            alt="Personnel attending a team briefing"
            width={1472}
            height={1104}
            loading="lazy"
            className="relative aspect-4/3 w-full object-cover"
          />
        </div>
      </section>

      <section className="border-y border-border bg-muted">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <SectionHeading eyebrow="Core Services" title="Areas of service">
            The categories below outline the areas Academy Guards is organised around.
          </SectionHeading>
          <div className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s, i) => {
              const Icon = serviceIcons[i] ?? ShieldCheck;
              return (
                <article key={s.title} className="bg-card p-7">
                  <Icon className="size-8 text-brand-red" aria-hidden />
                  <h3 className="mt-5 text-base font-bold text-primary">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </article>
              );
            })}
          </div>
          <Button asChild className="mt-8">
            <Link to="/services">
              View all services <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <SectionHeading
            eyebrow="Our Values"
            title="What every member is expected to uphold"
            onDark
          />
          <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <div key={v.title} className="border-t border-primary-foreground/25 pt-5">
                <span className="text-sm font-bold text-brand-red">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <SectionHeading eyebrow="Personnel & Applications" title="Three separate pathways">
          Choose the pathway that matches your situation. Each one has its own form and its own
          purpose.
        </SectionHeading>
        <div className="mt-10">
          <PathwayCards />
        </div>
      </section>

      <section className="border-t border-border bg-muted">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <SectionHeading eyebrow="Contact" title="Speak with Academy Guards" />
          <div>
            <ul className="grid gap-px border border-border bg-border sm:grid-cols-3">
              <li className="bg-card p-6">
                <Phone className="size-5 text-brand-red" aria-hidden />
                <p className="mt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Phone
                </p>
                <a
                  href={site.phoneHref}
                  className="mt-1 block text-sm font-semibold text-primary hover:underline"
                >
                  {site.phone}
                </a>
              </li>
              <li className="bg-card p-6">
                <Mail className="size-5 text-brand-red" aria-hidden />
                <p className="mt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Email
                </p>
                <a
                  href={`mailto:${site.email}`}
                  className="mt-1 block break-all text-sm font-semibold text-primary hover:underline"
                >
                  {site.email}
                </a>
              </li>
              <li className="bg-card p-6">
                <MapPin className="size-5 text-brand-red" aria-hidden />
                <p className="mt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Location
                </p>
                <p className="mt-1 text-sm font-semibold text-primary">{site.location}</p>
              </li>
            </ul>
            <Button asChild className="mt-6" variant="accent">
              <Link to="/contact">
                Contact us <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
