import { createFileRoute } from "@tanstack/react-router";

import { useAdmin } from "@/components/admin/store";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { adminInput, PageTitle } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/branches")({ component: Branches });

function Branches() {
  const { submissions, personnelRows, branchRows, can, saveBranch } = useAdmin();
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  return (
    <div>
      <PageTitle title="Branches & Units">
        Personnel and open submissions by branch or unit.
      </PageTitle>
      {can.manage && (
        <form
          className="mb-4 grid gap-3 border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) return;
            void saveBranch({
              name: name.trim(),
              location: location.trim() || null,
              contact_phone: phone.trim() || null,
              is_active: true,
            }).then(() => {
              setName("");
              setLocation("");
              setPhone("");
            });
          }}
        >
          <input aria-label="Branch name" placeholder="Branch / unit name" value={name} onChange={(event) => setName(event.target.value)} className={adminInput} required />
          <input aria-label="Location" placeholder="Location" value={location} onChange={(event) => setLocation(event.target.value)} className={adminInput} />
          <input aria-label="Contact phone" placeholder="Contact phone" value={phone} onChange={(event) => setPhone(event.target.value)} className={adminInput} />
          <Button type="submit" disabled={!name.trim()}>Add</Button>
        </form>
      )}
      <div className="overflow-x-auto border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Branch / Unit</TableHead>
              <TableHead className="text-right">Personnel</TableHead>
              <TableHead className="text-right">Active</TableHead>
              <TableHead className="text-right">Open submissions</TableHead>
              {can.manage && <TableHead className="text-right">Action</TableHead>}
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
                  {can.manage && (
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void saveBranch({ ...b, name: b.name, is_active: !b.is_active })}
                      >
                        {b.is_active ? "Deactivate" : "Activate"}
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
