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
import { SectionHeading } from "@/components/site/blocks";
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
          className="absolute inset-0 -z-10 bg-linear-to-r from-navy-deep via-navy-deep/90 to-navy-deep/25"
          aria-hidden
        />
        <div className="absolute inset-y-0 left-0 -z-10 w-1 bg-brand-red" aria-hidden />
        <div className="mx-auto grid max-w-[88rem] items-end gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.55fr)] lg:px-10 lg:py-32">
          <div className="max-w-3xl">
            <div className="flex items-center gap-4">
              <Logo className="h-14 sm:h-16" priority />
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary-foreground/75">
                Academy Guards{" "}
                <span className="mt-1 block text-[10px] font-medium tracking-[0.12em]">
                  Nigeria
                </span>
              </p>
            </div>
            <p className="mt-9 text-xs font-bold uppercase tracking-[0.24em] text-primary-foreground/70">
              Security Services · Personnel Training · Community Safety
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-extrabold uppercase leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Security
              <span className="block text-primary-foreground/75">with discipline.</span>
              <span className="block text-brand-red">Built on service.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
              Academy Guards provides organised security operations, event coverage, personnel
              development and community-focused safety support across Nigeria.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="accent">
                <Link to="/services">
                  Explore our services <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="onDark">
                <Link to="/contact">Request security support</Link>
              </Button>
            </div>
          </div>
          <aside className="hidden border-l border-primary-foreground/30 pl-7 pb-1 lg:block">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-foreground/60">
              Our guiding commitment
            </p>
            <p className="mt-5 max-w-[15ch] font-heading text-2xl font-semibold leading-snug text-primary-foreground xl:text-3xl">
              “{site.motto}”
            </p>
          </aside>
        </div>
      </section>

      <section className="site-reveal mx-auto grid max-w-[88rem] items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-10 lg:py-28">
        <div className="max-w-xl">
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
        <div className="relative lg:pl-10">
          <div
            className="absolute -left-0 top-8 hidden h-[72%] w-1 bg-brand-red lg:block"
            aria-hidden
          />
          <img
            src={briefing}
            alt="Personnel attending a team briefing"
            width={1472}
            height={1104}
            loading="lazy"
            className="relative aspect-[5/4] w-full object-cover"
          />
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Personnel attending a team briefing
          </p>
        </div>
      </section>

      <section className="border-y border-border bg-muted">
        <div className="mx-auto max-w-[88rem] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
          <SectionHeading eyebrow="Core Services" title="Areas of service">
            The categories below outline the areas Academy Guards is organised around.
          </SectionHeading>
          <div className="mt-10 grid border-y border-border sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s, i) => {
              const Icon = serviceIcons[i] ?? ShieldCheck;
              return (
                <article
                  key={s.title}
                  className="site-reveal border-b border-border bg-muted px-5 py-7 sm:border-r sm:px-7 lg:border-b-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-widest text-brand-red">
                      0{i + 1}
                    </span>
                    <Icon className="size-6 text-primary" aria-hidden />
                  </div>
                  <h3 className="mt-7 text-lg font-bold leading-snug text-primary">{s.title}</h3>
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
        <div className="mx-auto max-w-[88rem] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
          <SectionHeading
            eyebrow="Our Values"
            title="What every member is expected to uphold"
            onDark
          />
          <div className="mt-12 grid gap-x-12 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <div key={v.title} className="site-reveal border-t border-primary-foreground/25 py-6">
                <span className="text-sm font-bold text-brand-red">0{i + 1}</span>
                <h3 className="mt-2 font-heading text-xl font-bold">{v.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-primary-foreground/75">
                  {v.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-[88rem] gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-10">
          <div>
            <SectionHeading eyebrow="Security enquiries" title="Plan the support you need" onDark>
              Speak with Academy Guards about organised guarding, event security, patrols or
              community safety arrangements.
            </SectionHeading>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="accent">
                <Link to="/contact">
                  Contact Academy Guards <ArrowRight aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-px border border-primary-foreground/20 bg-primary-foreground/20 sm:grid-cols-2">
            <Link
              to="/personnel/recruitment"
              className="site-interactive bg-primary p-6 hover:bg-primary/80"
            >
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-red">
                Security Operations
              </p>
              <p className="mt-3 text-lg font-bold">Organised guarding and patrols</p>
              <ArrowRight className="mt-5 size-5" aria-hidden />
            </Link>
            <Link
              to="/personnel/volunteer"
              className="site-interactive bg-primary p-6 hover:bg-primary/80"
            >
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-red">
                Event Security
              </p>
              <p className="mt-3 text-lg font-bold">Planned coverage and crowd guidance</p>
              <ArrowRight className="mt-5 size-5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted">
        <div className="mx-auto grid max-w-[88rem] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:items-center lg:px-10">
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
