import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Lock } from "lucide-react";

import { useAdmin } from "@/components/admin/store";
import { StatusBadge } from "@/components/admin/ui";
import { fmtDate, initials } from "@/lib/admin/data";
import { useState } from "react";
import { adminInput } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import type { PersonnelRow } from "@/lib/supabase-db";

export const Route = createFileRoute("/admin/personnel/$id")({ component: Profile });

function Profile() {
  const { id } = Route.useParams();
  const { can, personnelRows, branchRows, updatePersonnel } = useAdmin();
  const p = personnelRows.find((x) => x.id === id);
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(p?.phone ?? "");
  const [email, setEmail] = useState(p?.email ?? "");
  const [branchId, setBranchId] = useState(p?.branch_id ?? "");
  const [status, setStatus] = useState<PersonnelRow["status"]>(p?.status ?? "active");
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
        {can.manage && (
          <section className="border-t border-border p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-primary">Personnel record</h2>
              <Button variant="outline" size="sm" onClick={() => setEditing((value) => !value)}>
                {editing ? "Cancel" : "Edit"}
              </Button>
            </div>
            {editing && (
              <form
                className="mt-4 grid gap-4 sm:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void updatePersonnel(p.id, {
                    phone: phone.trim(),
                    email: email.trim() || null,
                    branch_id: branchId || null,
                    status,
                  }).then(() => setEditing(false));
                }}
              >
                <label className="text-sm font-semibold">
                  Phone
                  <input value={phone} onChange={(event) => setPhone(event.target.value)} className={`${adminInput} mt-1 w-full`} />
                </label>
                <label className="text-sm font-semibold">
                  Email
                  <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={`${adminInput} mt-1 w-full`} />
                </label>
                <label className="text-sm font-semibold">
                  Branch / Unit
                  <select value={branchId} onChange={(event) => setBranchId(event.target.value)} className={`${adminInput} mt-1 w-full`}>
                    <option value="">Unassigned</option>
                    {branchRows.filter((branch) => branch.is_active).map((branch) => (
                      <option key={branch.id} value={branch.id}>{branch.name}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  Status
                  <select value={status} onChange={(event) => setStatus(event.target.value as PersonnelRow["status"])} className={`${adminInput} mt-1 w-full`}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                    <option value="discharged">Discharged</option>
                  </select>
                </label>
                <div className="sm:col-span-2">
                  <Button type="submit">Save personnel record</Button>
                </div>
              </form>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
