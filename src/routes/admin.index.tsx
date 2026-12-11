import { createFileRoute, Link } from "@tanstack/react-router";

import { useAdmin } from "@/components/admin/store";
import { PageTitle, StatCard, StatusBadge } from "@/components/admin/ui";
import { categoryLabel, fmtDate } from "@/lib/admin/data";

export const Route = createFileRoute("/admin/")({ component: Overview });

function Overview() {
  const { submissions, personnelRows } = useAdmin();
  const of = (c: string) => submissions.filter((s) => s.category === c);
  const pending = submissions.filter(
    (s) => s.status !== "Approved" && s.status !== "Rejected",
  ).length;
  const recent = [...submissions]
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 8);
  return (
    <div>
      <PageTitle title="Overview">
        A summary of personnel and submissions across the three application categories.
      </PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total personnel" value={personnelRows.length} hint="In the directory" />
        <StatCard
          label="New recruitment"
          value={of("recruitment").filter((s) => s.status === "Submitted").length}
          hint="Awaiting first review"
        />
        <StatCard
          label="Pending applications"
          value={pending}
          hint="Not yet decided, all categories"
        />
        <StatCard
          label="Regularization"
          value={of("regularization").length}
          hint="Submissions received"
        />
        <StatCard
          label="Camp volunteers"
          value={of("volunteer").length}
          hint="Submissions received"
        />
      </div>
      <section className="mt-8 border border-border bg-card">
        <h2 className="border-b border-border px-5 py-4 text-base font-bold text-primary">
          Recently submitted forms
        </h2>
        <ul className="divide-y divide-border">
          {recent.map((s) => (
            <li
              key={s.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{s.fullName}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {categoryLabel[s.category]} · {fmtDate(s.submittedAt)} · {s.reference}
                </p>
              </div>
              <StatusBadge status={s.status} />
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-border px-5 py-3 text-sm font-semibold text-primary">
          <Link to="/admin/recruitment" className="hover:underline">
            Recruitment →
          </Link>
          <Link to="/admin/regularization" className="hover:underline">
            Regularization →
          </Link>
          <Link to="/admin/volunteers" className="hover:underline">
            Camp volunteers →
          </Link>
        </div>
      </section>
    </div>
  );
}
