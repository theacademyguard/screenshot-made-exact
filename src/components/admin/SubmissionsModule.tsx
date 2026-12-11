import { Download, Eye, EyeOff, FileText, Lock, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fmtDate, STATUSES, type Category, type Status, type Submission } from "@/lib/admin/data";
import { maskNin } from "@/lib/forms/engine";
import { useAdmin } from "./store";
import { adminInput, PageTitle, StatusBadge } from "./ui";

function Detail({ item }: { item: Submission }) {
  const { can, setStatus, addNote, log, getDocumentUrl } = useAdmin();
  const [showNin, setShowNin] = useState(false);
  const [note, setNote] = useState("");
  const [viewed, setViewed] = useState<string | null>(null);

  return (
    <div className="space-y-6 text-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Submitted</p>
          <p className="font-medium">{fmtDate(item.submittedAt)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Email</p>
          <p className="break-all font-medium">{item.email}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">NIN (restricted)</p>
          {can.sensitive ? (
            <p className="flex items-center gap-2 font-medium tabular-nums">
              {showNin ? item.nin : maskNin(item.nin)}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (!showNin) log("NIN viewed", item.reference);
                  setShowNin((v) => !v);
                }}
              >
                {showNin ? <EyeOff aria-hidden /> : <Eye aria-hidden />}{" "}
                {showNin ? "Hide" : "Reveal"}
              </Button>
            </p>
          ) : (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Lock className="size-4" aria-hidden /> Not available to your role
            </p>
          )}
        </div>
        <div>
          <label htmlFor="status" className="text-xs text-muted-foreground">
            Status
          </label>
          <select
            id="status"
            value={item.status}
            disabled={!can.manage}
            onChange={(e) => {
              const nextStatus = e.target.value as Status;
              if (nextStatus === "Rejected") {
                const reason = window.prompt("Enter the reason for rejection:");
                if (!reason?.trim()) return;
                void addNote(item.id, `Rejection reason: ${reason.trim()}`);
              }
              void setStatus(item.id, nextStatus);
            }}
            className={`${adminInput} mt-1 block w-full disabled:opacity-60`}
          >
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {item.sections.map((s) => (
        <section key={s.title}>
          <h3 className="border-b border-border pb-1.5 text-xs font-bold uppercase tracking-widest text-primary">
            {s.title}
          </h3>
          <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {s.rows.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      {item.health && (
        <section>
          <h3 className="border-b border-border pb-1.5 text-xs font-bold uppercase tracking-widest text-primary">
            Health Information (restricted)
          </h3>
          {can.sensitive ? (
            <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {item.health.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 flex items-center gap-2 text-muted-foreground">
              <Lock className="size-4" aria-hidden /> Not available to your role
            </p>
          )}
        </section>
      )}

      <section>
        <h3 className="border-b border-border pb-1.5 text-xs font-bold uppercase tracking-widest text-primary">
          Uploaded Documents
        </h3>
        {can.sensitive ? (
          <ul className="mt-3 divide-y divide-border border border-border">
            {item.documents.map((d, index) => (
              <li
                key={`${d}-${index}`}
                className="flex items-center justify-between gap-3 px-3 py-2"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="truncate">{d}</span>
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const document = item.documentRows?.[index];
                    if (!document) {
                      setViewed(`${d} — no attached storage object`);
                      return;
                    }
                    try {
                      const url = await getDocumentUrl(document);
                      await log(`Document opened: ${d}`, item.reference);
                      window.open(url, "_blank", "noopener,noreferrer");
                    } catch (error) {
                      setViewed(
                        error instanceof Error ? error.message : "Unable to open this document.",
                      );
                    }
                  }}
                >
                  Review
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 flex items-center gap-2 text-muted-foreground">
            <Lock className="size-4" aria-hidden /> Not available to your role
          </p>
        )}
        {viewed && (
          <p role="status" className="mt-2 text-xs text-muted-foreground">
            {viewed}
          </p>
        )}
      </section>

      <section>
        <h3 className="border-b border-border pb-1.5 text-xs font-bold uppercase tracking-widest text-primary">
          Internal Notes
        </h3>
        {item.notes.length === 0 ? (
          <p className="mt-3 text-muted-foreground">No notes yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {item.notes.map((n, i) => (
              <li key={i} className="border-l-2 border-primary bg-muted px-3 py-2">
                <p>{n.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {n.by} · {fmtDate(n.at)}
                </p>
              </li>
            ))}
          </ul>
        )}
        {can.manage && (
          <form
            className="mt-3 flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              const t = note.trim();
              if (t) {
                addNote(item.id, t);
                setNote("");
              }
            }}
          >
            <input
              aria-label="Add an internal note"
              value={note}
              maxLength={500}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add an internal note"
              className={`${adminInput} flex-1`}
            />
            <Button type="submit" disabled={!note.trim()}>
              Add note
            </Button>
          </form>
        )}
      </section>
    </div>
  );
}

export function SubmissionsModule({
  category,
  title,
  description,
}: {
  category: Category;
  title: string;
  description: string;
}) {
  const { submissions, can, log } = useAdmin();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("newest");
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return submissions
      .filter((s) => s.category === category)
      .filter((s) => status === "All" || s.status === status)
      .filter(
        (s) =>
          !q ||
          [s.fullName, s.reference, s.branch, s.state, s.phone].some((v) =>
            v.toLowerCase().includes(q),
          ),
      )
      .sort((a, b) =>
        sort === "name"
          ? a.fullName.localeCompare(b.fullName)
          : sort === "oldest"
            ? a.submittedAt.localeCompare(b.submittedAt)
            : b.submittedAt.localeCompare(a.submittedAt),
      );
  }, [submissions, category, query, status, sort]);
  const open = submissions.find((s) => s.id === openId) ?? null;

  const exportCsv = () => {
    const head = [
      "Reference",
      "Full name",
      "Gender",
      "Phone",
      "Email",
      "State",
      "Branch",
      "Submitted",
      "Status",
    ];
    const lines = rows.map((s) =>
      [
        s.reference,
        s.fullName,
        s.gender,
        s.phone,
        s.email,
        s.state,
        s.branch,
        s.submittedAt,
        s.status,
      ]
        .map((v) => `"${v.replace(/"/g, '""')}"`)
        .join(","),
    );
    const url = URL.createObjectURL(
      new Blob([[head.join(","), ...lines].join("\n")], { type: "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `academy-guards-${category}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    log(`Exported ${rows.length} records (NIN, health and documents excluded)`, title);
  };

  return (
    <div>
      <PageTitle
        title={title}
        action={
          <Button
            variant="outline"
            disabled={!can.export}
            onClick={exportCsv}
            title={can.export ? undefined : "Export is limited to Super Administrators"}
          >
            {can.export ? <Download aria-hidden /> : <Lock aria-hidden />} Export CSV
          </Button>
        }
      >
        {description}
      </PageTitle>

      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <label className="relative block">
          <span className="sr-only">Search submissions</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, reference, branch or phone"
            className={`${adminInput} w-full pl-9`}
          />
        </label>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={adminInput}
        >
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className={adminInput}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      <div className="overflow-x-auto border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reference</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>State</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No submissions match your search.
                </TableCell>
              </TableRow>
            )}
            {rows.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="whitespace-nowrap font-mono text-xs">{s.reference}</TableCell>
                <TableCell className="whitespace-nowrap font-medium">{s.fullName}</TableCell>
                <TableCell className="whitespace-nowrap">{s.branch}</TableCell>
                <TableCell className="whitespace-nowrap">{s.state}</TableCell>
                <TableCell className="whitespace-nowrap">{fmtDate(s.submittedAt)}</TableCell>
                <TableCell>
                  <StatusBadge status={s.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setOpenId(s.id)}
                    aria-label={`View ${s.fullName}`}
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        {rows.length} application record{rows.length === 1 ? "" : "s"} shown. NIN values never
        appear in lists or exports.
      </p>

      <Dialog
        open={open !== null}
        onOpenChange={(o) => {
          if (!o) setOpenId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-3 text-xl text-primary">
                  {open.fullName} <StatusBadge status={open.status} />
                </DialogTitle>
                <DialogDescription className="font-mono text-xs">
                  {open.reference}
                </DialogDescription>
              </DialogHeader>
              <Detail key={open.id} item={open} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
