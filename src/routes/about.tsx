import { createFileRoute } from "@tanstack/react-router";

import { DraftNote, PageHero, SectionHeading } from "@/components/site/blocks";
import { SiteShell } from "@/components/site/SiteShell";
import { pageHead } from "@/lib/seo";
import { values } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => pageHead("About Us", "Who Academy Guards is: our purpose, mission, vision, values and organisational structure."),
  component: About,
});

const structure = [
  { tier: "Central Authority", text: "Sets policy, standards and direction for the whole organisation." },
  { tier: "Branch Coordination", text: "Coordinates personnel and duties within each branch or unit." },
  { tier: "Personnel", text: "Members who carry out assigned duties under established guidelines." },
];

function About() {
  return (
    <SiteShell>
      <PageHero eyebrow="About Us" title="A disciplined organisation in the service of people">
        Academy Guards is an independently identified security organisation operating in Nigeria.
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Overview" title="Who we are">
            Academy Guards exists to provide responsible security service, to develop its personnel, and to contribute
            to the protection of people and communities. It carries its own name, emblem, uniform and administration.
          </SectionHeading>
        </div>
        <div>
          <SectionHeading eyebrow="Background & History" title="How we began" />
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            The founding story, key milestones and dates of Academy Guards will be published here.
          </p>
          <DraftNote>Placeholder — history, dates and milestones to be supplied by Academy Guards.</DraftNote>
        </div>
      </section>

      <section className="border-y border-border bg-muted">
        <div className="mx-auto grid max-w-7xl gap-px px-4 py-20 sm:px-6 md:grid-cols-2">
          <article className="border border-border border-t-4 border-t-primary bg-card p-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-brand-red">Mission</h2>
            <p className="mt-4 text-xl font-semibold leading-snug text-primary">
              To provide responsible security service and to develop disciplined personnel for the protection of
              people and communities.
            </p>
            <DraftNote>Draft wording — for approval.</DraftNote>
          </article>
          <article className="border border-border border-t-4 border-t-brand-red bg-card p-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-brand-red">Vision</h2>
            <p className="mt-4 text-xl font-semibold leading-snug text-primary">
              A trusted body of disciplined men and women, committed to service and to the betterment of humanity.
            </p>
            <DraftNote>Draft wording — for approval.</DraftNote>
          </article>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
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
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <SectionHeading eyebrow="Organisational Structure" title="How we are organised" onDark />
          <ol className="mt-10 grid gap-px bg-primary-foreground/20 md:grid-cols-3">
            {structure.map((s, i) => (
              <li key={s.tier} className="bg-primary p-7">
                <span className="text-sm font-bold text-brand-red">Level {i + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{s.tier}</h3>
                <p className="mt-2 text-sm leading-relaxed text-primary-foreground/75">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 inline-block border border-dashed border-primary-foreground/40 px-3 py-1.5 text-xs text-primary-foreground/75">
            Outline only — offices, titles and leadership names to be supplied by Academy Guards.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <SectionHeading eyebrow="Relationship with The Academy" title="Distinct identity, shared commitment" />
        <p className="mt-5 text-base leading-relaxed text-muted-foreground">
          Academy Guards maintains its own identity, structure and administration. It works in association with The
          Academy — the Advanced Center for Advocacy, Development and Empowerment of Muslim Communities/Youth — and
          supports security arrangements for its activities, including the annual camp. Many of our personnel are
          drawn from branches and units of The Academy.
        </p>
        <DraftNote>Draft wording — the formal description of this relationship is to be confirmed.</DraftNote>
      </section>
    </SiteShell>
  );
}
