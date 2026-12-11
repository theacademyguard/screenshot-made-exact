import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { adminInput, PageTitle, StatusBadge } from "@/components/admin/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BRANCHES, initials, personnel } from "@/lib/admin/data";

export const Route = createFileRoute("/admin/personnel/")({ component: Directory });

function Directory() {
  const [q, setQ] = useState("");
  const [branch, setBranch] = useState("All");
  const term = q.trim().toLowerCase();
  const rows = personnel.filter((p) => (branch === "All" || p.branch === branch) && (!term || [p.fullName, p.id, p.position].some((v) => v.toLowerCase().includes(term))));
  return (
    <div>
      <PageTitle title="Personnel Directory">Registered personnel, their branch or unit, position and status.</PageTitle>
      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <label className="relative block"><span className="sr-only">Search personnel</span><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, ID or position" className={`${adminInput} w-full pl-9`} /></label>
        <select aria-label="Filter by branch" value={branch} onChange={(e) => setBranch(e.target.value)} className={adminInput}><option value="All">All branches</option>{BRANCHES.map((b) => <option key={b}>{b}</option>)}</select>
      </div>
      <div className="overflow-x-auto border border-border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Personnel ID</TableHead><TableHead>Name</TableHead><TableHead>Branch / Unit</TableHead><TableHead>Position</TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {rows.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">No personnel match your search.</TableCell></TableRow>}
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="whitespace-nowrap font-mono text-xs">{p.id}</TableCell>
                <TableCell className="whitespace-nowrap">
                  <Link to="/admin/personnel/$id" params={{ id: p.id }} className="flex items-center gap-3 font-medium text-primary hover:underline">
                    <span className="flex size-9 shrink-0 items-center justify-center bg-primary text-xs font-bold text-primary-foreground" aria-hidden>{initials(p.fullName)}</span>{p.fullName}
                  </Link>
                </TableCell>
                <TableCell className="whitespace-nowrap">{p.branch}</TableCell>
                <TableCell className="whitespace-nowrap">{p.position}</TableCell>
                <TableCell className="whitespace-nowrap text-xs"><span className="block">{p.phone}</span><span className="text-muted-foreground">{p.email}</span></TableCell>
                <TableCell><StatusBadge status={p.status} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{rows.length} sample record{rows.length === 1 ? "" : "s"} shown.</p>
    </div>
  );
}
