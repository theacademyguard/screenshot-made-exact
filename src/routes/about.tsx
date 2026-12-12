import { createFileRoute } from "@tanstack/react-router";

import briefing from "@/assets/guards-briefing.jpg";
import { PageHero, SectionHeading } from "@/components/site/blocks";
import { SiteShell } from "@/components/site/SiteShell";
import { pageHead } from "@/lib/seo";
import { values } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About Us",
      "Who Academy Guards is: our purpose, mission, vision, values and organisational structure.",
    ),
  component: About,
});

const structure = [
  {
    tier: "Central Authority",
    text: "Sets policy, standards and direction for the whole organisation.",
  },
  {
    tier: "Branch Coordination",
    text: "Coordinates personnel and duties within each branch or unit.",
  },
  {
    tier: "Personnel",
    text: "Members who carry out assigned duties under established guidelines.",
  },
];

function About() {
  return (
    <SiteShell>
      <PageHero eyebrow="About Us" title="A disciplined organisation in the service of people">
        Academy Guards is an independently identified security organisation operating in Nigeria.
      </PageHero>

      <section className="site-reveal mx-auto grid max-w-[88rem] items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-28">
        <div className="relative order-2 lg:order-1">
          <div
            className="absolute -bottom-3 -right-3 h-1/2 w-1/2 border-b-2 border-r-2 border-brand-red"
            aria-hidden
          />
          <img
            src={briefing}
            alt="Academy Guards personnel attending a team briefing"
            width={1472}
            height={1104}
            loading="lazy"
            className="relative aspect-[5/4] w-full object-cover"
          />
        </div>
        <div className="order-1 lg:order-2">
          <SectionHeading eyebrow="Overview" title="Who we are">
            Academy Guards exists to provide responsible security service, to develop its personnel,
            and to contribute to the protection of people and communities. It carries its own name,
            emblem, uniform and administration.
          </SectionHeading>
          <div className="mt-8 border-l-2 border-brand-red pl-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-red">
              Our identity
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Academy Guards maintains its own name, emblem, uniform and administration as an
              independently identified security organisation operating in Nigeria.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-muted">
        <div className="mx-auto grid max-w-[88rem] gap-0 px-4 py-16 sm:px-6 md:grid-cols-2 lg:px-10 lg:py-20">
          <article className="site-reveal border-b border-border bg-muted py-8 md:border-b-0 md:border-r md:pr-10">
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-brand-red">
              Mission
            </h2>
            <p className="mt-5 max-w-xl font-heading text-2xl font-semibold leading-snug text-primary sm:text-3xl">
              To provide responsible security service and to develop disciplined personnel for the
              protection of people and communities.
            </p>
          </article>
          <article className="site-reveal py-8 md:pl-10">
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-brand-red">Vision</h2>
            <p className="mt-5 max-w-xl font-heading text-2xl font-semibold leading-snug text-primary sm:text-3xl">
              A trusted body of disciplined men and women, committed to service and to the
              betterment of humanity.
            </p>
          </article>
        </div>
      </section>

      <section className="site-reveal mx-auto max-w-[88rem] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <SectionHeading eyebrow="Core Values" title="The standards we hold" />
        <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="border-l-2 border-brand-red pl-5">
              <dt className="text-lg font-bold text-primary">{v.title}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{v.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-[88rem] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
          <SectionHeading eyebrow="Organisational Structure" title="How we are organised" onDark />
          <ol className="mt-10 grid gap-px bg-primary-foreground/20 md:grid-cols-3">
            {structure.map((s, i) => (
              <li key={s.tier} className="site-reveal bg-primary p-7">
                <span className="text-sm font-bold text-brand-red">Level {i + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{s.tier}</h3>
                <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="site-reveal mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <SectionHeading
          eyebrow="Relationship with The Academy"
          title="Distinct identity, shared commitment"
        />
        <p className="mt-5 text-base leading-relaxed text-muted-foreground">
          Academy Guards maintains its own identity, structure and administration. It works in
          association with The Academy — the Advanced Center for Advocacy, Development and
          Empowerment of Muslim Communities/Youth — and supports security arrangements for its
          activities, including the annual camp. Many of our personnel are drawn from branches and
          units of The Academy.
        </p>
      </section>
    </SiteShell>
  );
}
