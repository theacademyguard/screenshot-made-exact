import { createFileRoute } from "@tanstack/react-router";

import { useAdmin } from "@/components/admin/store";
import { PageTitle } from "@/components/admin/ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/admin/branches")({ component: Branches });

function Branches() {
  const { submissions, personnelRows, branchRows } = useAdmin();
  return (
    <div>
      <PageTitle title="Branches & Units">
        Personnel and open submissions by branch or unit.
      </PageTitle>
      <div className="overflow-x-auto border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Branch / Unit</TableHead>
              <TableHead className="text-right">Personnel</TableHead>
              <TableHead className="text-right">Active</TableHead>
              <TableHead className="text-right">Open submissions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {branchRows.map((b) => {
              const people = personnelRows.filter((p) => p.branch_id === b.id);
              return (
                <TableRow key={b.id}>
                  <TableCell className="font-medium text-primary">{b.name}</TableCell>
                  <TableCell className="text-right tabular-nums">{people.length}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {people.filter((p) => p.status === "active").length}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {
                      submissions.filter(
                        (s) =>
                          s.branch === b.name && s.status !== "Approved" && s.status !== "Rejected",
                      ).length
                    }
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
