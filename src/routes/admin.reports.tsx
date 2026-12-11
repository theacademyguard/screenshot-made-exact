import { createFileRoute } from "@tanstack/react-router";

import { useAdmin } from "@/components/admin/store";
import { Bars, PageTitle } from "@/components/admin/ui";
import { categoryLabel, STATUSES, type Category } from "@/lib/admin/data";

export const Route = createFileRoute("/admin/reports")({ component: Reports });

const cats: Category[] = ["recruitment", "regularization", "volunteer"];

function Reports() {
  const { submissions, branchRows } = useAdmin();
  const card = "border border-border bg-card p-6";
  return (
    <div>
      <PageTitle title="Reports & Analytics">
        Counts only — no NIN, health or identity information appears in reports.
      </PageTitle>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className={card}>
          <h2 className="mb-5 text-base font-bold text-primary">Submissions by category</h2>
          <Bars
            rows={cats.map((c) => [
              categoryLabel[c],
              submissions.filter((s) => s.category === c).length,
            ])}
          />
        </section>
        <section className={card}>
          <h2 className="mb-5 text-base font-bold text-primary">Submissions by status</h2>
          <Bars
            rows={STATUSES.map((st) => [st, submissions.filter((s) => s.status === st).length])}
          />
        </section>
        <section className={card}>
          <h2 className="mb-5 text-base font-bold text-primary">Submissions by branch</h2>
          <Bars
            rows={branchRows.map((b) => [
              b.name,
              submissions.filter((s) => s.branch === b.name).length,
            ])}
          />
        </section>
        <section className={card}>
          <h2 className="mb-5 text-base font-bold text-primary">Recruitment by gender</h2>
          <Bars
            rows={["Male", "Female"].map((g) => [
              g,
              submissions.filter((s) => s.category === "recruitment" && s.gender === g).length,
            ])}
          />
        </section>
      </div>
    </div>
  );
}
