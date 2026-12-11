import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";

import { useAdmin } from "@/components/admin/store";
import { StatusBadge } from "@/components/admin/ui";
import { fmtDate, initials } from "@/lib/admin/data";

export const Route = createFileRoute("/admin/personnel/$id")({ component: Profile });

function Profile() {
  const { id } = Route.useParams();
  const { can, personnelRows, branchRows } = useAdmin();
  const p = personnelRows.find((x) => x.id === id);
  const branchName = p
    ? (branchRows.find((b) => b.id === p.branch_id)?.name ?? "Unassigned")
    : "Unassigned";
  const back = (
    <Link
      to="/admin/personnel"
      className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden /> Personnel Directory
    </Link>
  );
  if (!p)
    return (
      <div>
        {back}
        <p className="mt-6 text-muted-foreground">No personnel record was found for “{id}”.</p>
      </div>
    );
  const rows: [string, string][] = [
    ["Personnel ID", p.personnel_number],
    ["Branch / Unit", branchName],
    ["Personnel type", p.personnel_type === "regularized_member" ? "Regularized member" : "Member"],
    ["Phone", p.phone],
    ["Email", p.email ?? ""],
    ["Date registered", p.joined_at ? fmtDate(p.joined_at) : "Not recorded"],
  ];
  return (
    <div>
      {back}
      <div className="mt-5 border border-border border-t-4 border-t-primary bg-card">
        <div className="flex flex-col gap-5 border-b border-border p-6 sm:flex-row sm:items-center">
          <span
            className="flex size-24 shrink-0 items-center justify-center bg-primary text-3xl font-extrabold text-primary-foreground"
            role="img"
            aria-label="Photograph placeholder"
          >
            {initials(p.full_name)}
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-primary">{p.full_name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {p.personnel_type === "regularized_member" ? "Regularized member" : "Member"} ·{" "}
              {branchName}
            </p>
            <div className="mt-3">
              <StatusBadge status={p.status} />
            </div>
          </div>
        </div>
        <dl className="grid gap-x-8 gap-y-5 p-6 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {k}
              </dt>
              <dd className="mt-1 break-all font-medium">{v}</dd>
            </div>
          ))}
          <div>
            <dt className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              NIN & identity documents
            </dt>
            <dd className="mt-1 flex items-center gap-2 text-muted-foreground">
              <Lock className="size-4" aria-hidden />
              {can.sensitive
                ? "Held in the original submission record"
                : "Not available to your role"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
