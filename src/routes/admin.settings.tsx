import { createFileRoute } from "@tanstack/react-router";
import { Check, Minus } from "lucide-react";
import { useState } from "react";

import { useAdmin } from "@/components/admin/store";
import { adminInput, PageTitle } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { fmtDate, permissions, ROLES } from "@/lib/admin/data";

export const Route = createFileRoute("/admin/settings")({ component: SettingsPage });

function SettingsPage() {
  const { audit, campDays, setCampDays, can } = useAdmin();
  const [date, setDate] = useState("");
  const card = "border border-border bg-card p-6";
  const mark = (v: boolean) =>
    v ? (
      <Check className="mx-auto size-4 text-success" aria-label="Allowed" />
    ) : (
      <Minus className="mx-auto size-4 text-muted-foreground" aria-label="Not allowed" />
    );
  return (
    <div>
      <PageTitle title="Settings">Camp dates, access roles and the audit trail.</PageTitle>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className={card}>
          <h2 className="text-base font-bold text-primary">Annual camp dates</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure the dates shown in the annual camp volunteer form.
          </p>
          {campDays.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No camp dates configured.</p>
          ) : (
            <ul className="mt-4 flex flex-wrap gap-2">
              {campDays.map((campDate) => (
                <li
                  key={campDate}
                  className="flex items-center gap-2 border border-input px-2.5 py-1 text-sm"
                >
                  {fmtDate(campDate)}
                  {can.manageCampDates && (
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${fmtDate(campDate)}`}
                      onClick={() =>
                        void setCampDays(campDays.filter((value) => value !== campDate))
                      }
                    >
                      ×
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {can.manageCampDates && (
            <form
              className="mt-4 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (date && !campDays.includes(date)) {
                  void setCampDays([...campDays, date].sort()).then(() => setDate(""));
                }
              }}
            >
              <input
                type="date"
                aria-label="Camp date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className={adminInput}
              />
              <Button type="submit" disabled={!date}>
                Add date
              </Button>
            </form>
          )}
        </section>

        <section className={card}>
          <h2 className="text-base font-bold text-primary">Roles and access</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-2 pr-3 font-bold">Role</th>
                  <th className="px-2 py-2 text-center font-bold">NIN, health, documents</th>
                  <th className="px-2 py-2 text-center font-bold">Status & notes</th>
                  <th className="px-2 py-2 text-center font-bold">Export</th>
                </tr>
              </thead>
              <tbody>
                {ROLES.map((r) => (
                  <tr key={r} className="border-b border-border last:border-0">
                    <td className="py-2.5 pr-3 font-medium">{r}</td>
                    <td>{mark(permissions[r].sensitive)}</td>
                    <td>{mark(permissions[r].manage)}</td>
                    <td>{mark(permissions[r].export)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Role access is determined by the signed-in user’s active administrator profile.
          </p>
        </section>

        <section className={`${card} xl:col-span-2`}>
          <h2 className="text-base font-bold text-primary">Audit trail</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Sensitive actions — viewing a NIN, opening a document, changing a status, adding a note,
            exporting — are recorded here.
          </p>
          {audit.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No sensitive actions recorded during this visit.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border border border-border text-sm">
              {audit.map((a, i) => (
                <li
                  key={i}
                  className="grid gap-1 px-3 py-2 sm:grid-cols-[9rem_11rem_minmax(0,1fr)]"
                >
                  <span className="text-xs text-muted-foreground">
                    {fmtDate(a.at)} {a.at.slice(11, 16)} UTC
                  </span>
                  <span className="font-medium">{a.by}</span>
                  <span>
                    {a.action} — <span className="text-muted-foreground">{a.target}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`${card} xl:col-span-2`}>
          <h2 className="text-base font-bold text-primary">Data retention</h2>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Retention periods and deletion procedures for each category will be set here once
            Academy Guards confirms its policy. Camp volunteer records are intended to be kept only
            for the camp they relate to.
          </p>
        </section>
      </div>
    </div>
  );
}
