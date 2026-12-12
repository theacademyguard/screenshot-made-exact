import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck, GraduationCap, ShieldCheck, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHero, SectionHeading } from "@/components/site/blocks";
import { SiteShell } from "@/components/site/SiteShell";
import { pageHead } from "@/lib/seo";
import { services } from "@/lib/site";

export const Route = createFileRoute("/services")({
  head: () =>
    pageHead("Services", "An overview of the areas of service Academy Guards is organised around."),
  component: Services,
});

const icons = [ShieldCheck, CalendarCheck, GraduationCap, Users] as const;
const points = [
  ["Access control", "Patrol arrangements", "Duty rosters and reporting"],
  ["Entry and exit guidance", "Crowd guidance", "Coordination with organisers"],
  ["Orientation", "Drill and conduct", "Duty readiness"],
  ["Safety awareness", "Community coordination", "Support during gatherings"],
] as const;

function Services() {
  return (
    <SiteShell>
      <PageHero eyebrow="Services" title="Areas of service">
        A summary of the areas Academy Guards is organised around.
      </PageHero>
      <section className="mx-auto max-w-[88rem] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <SectionHeading eyebrow="Overview" title="What we are organised to do" />
        <div className="mt-10 divide-y divide-border border-y border-border">
          {services.map((s, i) => {
            const Icon = icons[i] ?? ShieldCheck;
            return (
              <article
                key={s.title}
                className="site-reveal grid gap-5 py-7 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-8 sm:py-9"
              >
                <div className="flex items-start justify-between sm:block">
                  <span className="text-xs font-bold tracking-widest text-brand-red">0{i + 1}</span>
                  <Icon className="size-6 text-primary sm:mt-5" aria-hidden />
                </div>
                <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(15rem,0.7fr)] md:gap-10">
                  <div>
                    <h2 className="font-heading text-xl font-bold text-primary sm:text-2xl">
                      {s.title}
                    </h2>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                      {s.text}
                    </p>
                  </div>
                  <ul className="space-y-2 border-l-2 border-brand-red pl-5 text-sm text-foreground/85">
                    {(points[i] ?? []).map((p) => (
                      <li key={p} className="flex items-start gap-2.5">
                        <span className="size-1.5 shrink-0 bg-brand-red" aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-extrabold">Have an enquiry about our services?</h2>
            <p className="mt-2 text-sm text-primary-foreground/80">
              Contact Academy Guards directly and we will respond through our official channels.
            </p>
          </div>
          <Button asChild size="lg" variant="accent">
            <Link to="/contact">
              Contact us <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
