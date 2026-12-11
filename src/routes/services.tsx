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
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <SectionHeading eyebrow="Overview" title="What we are organised to do" />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {services.map((s, i) => {
            const Icon = icons[i] ?? ShieldCheck;
            return (
              <article
                key={s.title}
                className="grid grid-cols-[auto_minmax(0,1fr)] gap-6 border border-border bg-card p-8"
              >
                <span className="flex size-14 items-center justify-center bg-primary text-primary-foreground">
                  <Icon className="size-7" aria-hidden />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-primary">{s.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                  <ul className="mt-5 space-y-2 text-sm text-foreground/85">
                    {(points[i] ?? []).map((p) => (
                      <li key={p} className="flex items-center gap-2.5">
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
