import { createFileRoute } from "@tanstack/react-router";

import { PageHero, PathwayCards } from "@/components/site/blocks";
import { SiteShell } from "@/components/site/SiteShell";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/personnel/")({
  head: () => pageHead("Personnel & Applications", "Recruitment, Personnel Regularization and Volunteer Service — three separate pathways with Academy Guards."),
  component: Personnel,
});

const guidance = [
  ["Have your NIN ready", "Your National Identification Number is required on all three forms."],
  ["Prepare your documents", "A recent passport photograph and a valid means of identification (JPG, PNG or PDF, up to 5 MB each)."],
  ["Review before you submit", "You can move back and forth between sections and check everything before submitting."],
] as const;

function Personnel() {
  return (
    <SiteShell>
      <PageHero eyebrow="Personnel & Applications" title="Choose the pathway that applies to you">
        The three processes below are completely separate. Please read each description carefully before you continue.
      </PageHero>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><PathwayCards /></section>
      <section className="border-t border-border bg-muted">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="text-xl font-bold text-primary">Before you begin</h2>
          <dl className="mt-6 grid gap-6 md:grid-cols-3">
            {guidance.map(([t, d]) => (
              <div key={t} className="border-l-2 border-brand-red pl-5">
                <dt className="font-semibold text-primary">{t}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </SiteShell>
  );
}
