import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { initialSubmissions, permissions, type Role, type Status, type Submission } from "@/lib/admin/data";

export interface AuditEntry { at: string; by: Role; action: string; target: string }
interface Store {
  role: Role; setRole: (r: Role) => void; can: (typeof permissions)[Role];
  submissions: Submission[]; audit: AuditEntry[];
  log: (action: string, target: string) => void;
  setStatus: (id: string, status: Status) => void;
  addNote: (id: string, text: string) => void;
  campDays: string[]; setCampDays: (d: string[]) => void;
}

const Ctx = createContext<Store | null>(null);

// In-memory only: the admin preview keeps changes for the current visit and stores nothing.
export function AdminProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("Super Administrator");
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [campDays, setCampDays] = useState<string[]>([]);

  const log = useCallback((action: string, target: string) => {
    setAudit((a) => [{ at: new Date().toISOString(), by: role, action, target }, ...a]);
  }, [role]);

  const value = useMemo<Store>(() => ({
    role, setRole, can: permissions[role], submissions, audit, log, campDays, setCampDays,
    setStatus: (id, status) => {
      if (!permissions[role].manage) return;
      const item = submissions.find((s) => s.id === id);
      setSubmissions((list) => list.map((s) => (s.id === id ? { ...s, status } : s)));
      log(`Status changed to “${status}”`, item?.reference ?? id);
    },
    addNote: (id, text) => {
      if (!permissions[role].manage) return;
      const item = submissions.find((s) => s.id === id);
      setSubmissions((list) => list.map((s) => (s.id === id ? { ...s, notes: [...s.notes, { at: new Date().toISOString().slice(0, 10), by: role, text }] } : s)));
      log("Internal note added", item?.reference ?? id);
    },
  }), [role, submissions, audit, log, campDays]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdmin(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useAdmin must be used inside AdminProvider");
  return s;
}
