import { createFileRoute } from "@tanstack/react-router";

import { useAdmin } from "@/components/admin/store";
import { PageTitle } from "@/components/admin/ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BRANCHES, personnel } from "@/lib/admin/data";

export const Route = createFileRoute("/admin/branches")({ component: Branches });

function Branches() {
  const { submissions } = useAdmin();
  return (
    <div>
      <PageTitle title="Branches & Units">Personnel and open submissions by branch or unit. Branch names here are samples.</PageTitle>
      <div className="overflow-x-auto border border-border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Branch / Unit</TableHead><TableHead className="text-right">Personnel</TableHead><TableHead className="text-right">Active</TableHead><TableHead className="text-right">Open submissions</TableHead></TableRow></TableHeader>
          <TableBody>
            {BRANCHES.map((b) => {
              const people = personnel.filter((p) => p.branch === b);
              return (
                <TableRow key={b}>
                  <TableCell className="font-medium text-primary">{b}</TableCell>
                  <TableCell className="text-right tabular-nums">{people.length}</TableCell>
                  <TableCell className="text-right tabular-nums">{people.filter((p) => p.status === "Active").length}</TableCell>
                  <TableCell className="text-right tabular-nums">{submissions.filter((s) => s.branch === b && s.status !== "Approved" && s.status !== "Rejected").length}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
