import { createFileRoute } from "@tanstack/react-router";

import { useAdmin } from "@/components/admin/store";
import { Bars, PageTitle } from "@/components/admin/ui";
import { categoryLabel, STATUSES, type Category } from "@/lib/admin/data";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export const Route = createFileRoute("/admin/reports")({ component: Reports });

const cats: Category[] = ["recruitment", "regularization", "volunteer"];

function Reports() {
  const { submissions, branchRows, personnelRows } = useAdmin();
  const card = "border border-border bg-card p-6";
  const exportCsv = () => {
    const rows = [
      ["Metric", "Value"],
      ["Total applications", String(submissions.length)],
      ["Approved applications", String(submissions.filter((s) => s.status === "Approved").length)],
      ["Rejected applications", String(submissions.filter((s) => s.status === "Rejected").length)],
      ["Pending applications", String(submissions.filter((s) => s.status !== "Approved" && s.status !== "Rejected").length)],
      ["Camp volunteer applications", String(submissions.filter((s) => s.category === "volunteer").length)],
      ["Total personnel", String(personnelRows.length)],
      ["Active personnel", String(personnelRows.filter((p) => p.status === "active").length)],
      ["Inactive personnel", String(personnelRows.filter((p) => p.status === "inactive").length)],
    ];
    const blob = new Blob([rows.map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "academy-guards-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div>
      <PageTitle
        title="Reports & Analytics"
        action={
          <Button variant="outline" onClick={exportCsv}>
            <Download aria-hidden /> Export CSV
          </Button>
        }
      >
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
        <section className={card}>
          <h2 className="mb-5 text-base font-bold text-primary">Personnel by status</h2>
          <Bars
            rows={["active", "inactive", "suspended", "discharged"].map((status) => [
              status[0].toUpperCase() + status.slice(1),
              personnelRows.filter((person) => person.status === status).length,
            ])}
          />
        </section>
        <section className={card}>
          <h2 className="mb-5 text-base font-bold text-primary">Personnel by branch</h2>
          <Bars
            rows={branchRows.map((branch) => [
              branch.name,
              personnelRows.filter((person) => person.branch_id === branch.id).length,
            ])}
          />
        </section>
      </div>
    </div>
  );
}
