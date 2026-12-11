import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";

import { permissions, type Role, type Status, type Submission } from "@/lib/admin/data";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type {
  AdminProfileRow,
  ApplicationDetailRow,
  ApplicationDocumentRow,
  ApplicationHealthRow,
  ApplicationRow,
  AuditLogRow,
  BranchRow,
  CampDateRow,
  ApplicationNoteRow,
  PersonnelRow,
} from "@/lib/supabase-db";

export interface AuditEntry {
  at: string;
  by: Role;
  action: string;
  target: string;
}
interface Store {
  role: Role;
  setRole: (r: Role) => void;
  can: (typeof permissions)[Role];
  session: Session | null;
  loading: boolean;
  authError: string;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  dataError: string;
  submissions: Submission[];
  audit: AuditEntry[];
  personnelRows: PersonnelRow[];
  branchRows: BranchRow[];
  log: (action: string, target: string) => void;
  setStatus: (id: string, status: Status) => Promise<void>;
  addNote: (id: string, text: string) => Promise<void>;
  getDocumentUrl: (document: ApplicationDocumentRow) => Promise<string>;
  campDays: string[];
  setCampDays: (d: string[]) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePersonnel: (
    id: string,
    changes: Partial<
      Pick<
        PersonnelRow,
        "full_name" | "phone" | "email" | "branch_id" | "personnel_type" | "status"
      >
    >,
  ) => Promise<void>;
  saveBranch: (branch: Partial<BranchRow> & { name: string }) => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("Read-only Officer");
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [dataError, setDataError] = useState("");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [personnelRows, setPersonnelRows] = useState<PersonnelRow[]>([]);
  const [branchRows, setBranchRows] = useState<BranchRow[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [campDays, setCampDays] = useState<string[]>([]);

  const loadData = useCallback(
    async (currentSession: Session) => {
      setLoading(true);
      setDataError("");
      try {
        const supabase = getSupabaseClient();
        const profileResult = await supabase
          .from("admin_profiles")
          .select("user_id,full_name,role,is_active")
          .eq("user_id", currentSession.user.id)
          .maybeSingle();
        if (profileResult.error) throw profileResult.error;
        const profile = profileResult.data as AdminProfileRow | null;
        if (!profile?.is_active)
          throw new Error("This account is not an active Academy Guards administrator.");

        const roleMap: Record<AdminProfileRow["role"], Role> = {
          super_admin: "Super Administrator",
          admin: "Super Administrator",
          reviewer: "Reviewing Officer",
          records_officer: "Read-only Officer",
        };
        setRole(roleMap[profile.role]);

        const [
          applicationsResult,
          branchesResult,
          personnelResult,
          detailsResult,
          documentsResult,
          healthResult,
          auditResult,
          campDatesResult,
          applicationNotesResult,
        ] = await Promise.all([
          supabase.from("applications").select("*").order("submitted_at", { ascending: false }),
          supabase.from("branches").select("*").order("name"),
          supabase.from("personnel").select("*").order("full_name"),
          supabase.from("application_details").select("*"),
          supabase.from("application_documents").select("*"),
          supabase.from("application_health_details").select("*"),
          supabase
            .from("audit_logs")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(500),
          supabase.from("camp_dates").select("*").order("camp_date", { ascending: true }),
          supabase.from("application_notes").select("*").order("created_at", { ascending: false }),
        ]);

        if (applicationsResult.error) throw applicationsResult.error;
        if (branchesResult.error) throw branchesResult.error;
        if (personnelResult.error) throw personnelResult.error;

        const applications = (applicationsResult.data ?? []) as ApplicationRow[];
        const branches = (branchesResult.data ?? []) as BranchRow[];
        const personnel = (personnelResult.data ?? []) as PersonnelRow[];
        const details = (detailsResult.data ?? []) as ApplicationDetailRow[];
        const documents = (documentsResult.data ?? []) as ApplicationDocumentRow[];
        const health = (healthResult.data ?? []) as ApplicationHealthRow[];
        const logs = (auditResult.data ?? []) as AuditLogRow[];
        const campDates = (campDatesResult.data ?? []) as CampDateRow[];
        const applicationNotes = (applicationNotesResult.data ?? []) as ApplicationNoteRow[];
        setBranchRows(branches);
        setPersonnelRows(personnel);
        setCampDays(campDates.map((row) => row.camp_date));

        const detailsById = new Map(details.map((row) => [row.application_id, row]));
        const documentsById = new Map<string, ApplicationDocumentRow[]>();
        for (const document of documents) {
          documentsById.set(document.application_id, [
            ...(documentsById.get(document.application_id) ?? []),
            document,
          ]);
        }
        const healthById = new Map(health.map((row) => [row.application_id, row]));
        const branchesById = new Map(branches.map((branch) => [branch.id, branch]));
        const notesByApplication = new Map<string, ApplicationNoteRow[]>();
        for (const note of applicationNotes) {
          notesByApplication.set(note.application_id, [
            ...(notesByApplication.get(note.application_id) ?? []),
            note,
          ]);
        }

        const statusMap: Record<ApplicationRow["status"], Status> = {
          submitted: "Submitted",
          under_review: "Under Review",
          shortlisted: "Additional Information Required",
          approved: "Approved",
          rejected: "Rejected",
          withdrawn: "Rejected",
          completed: "Approved",
        };
        const categoryMap: Record<ApplicationRow["application_type"], Submission["category"]> = {
          recruitment: "recruitment",
          regularization: "regularization",
          camp_volunteer: "volunteer",
        };

        setSubmissions(
          applications.map((application) => {
            const detail = detailsById.get(application.id);
            const form = detail?.form_data ?? {};
            const state = typeof form.stateOfOrigin === "string" ? form.stateOfOrigin : "";
            const branch = application.branch_id
              ? (branchesById.get(application.branch_id)?.name ?? "")
              : "";
            const healthRow = healthById.get(application.id);
            const healthRows: [string, string][] | null = healthRow
              ? Object.entries(healthRow.health_data).map(([key, value]) => [
                  key,
                  typeof value === "string" ? value : JSON.stringify(value),
                ])
              : null;
            const fileRows = documentsById.get(application.id) ?? [];
            const allRows: [string, string][] = Object.entries(form)
              .filter(
                ([key]) =>
                  ![
                    "medicalCondition",
                    "medicalDetails",
                    "disability",
                    "disabilityDetails",
                    "bloodGroup",
                    "genotype",
                    "physicallyFit",
                  ].includes(key),
              )
              .filter(([, value]) => typeof value === "string" || typeof value === "boolean")
              .map(([key, value]) => [
                key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase()),
                String(value),
              ]);

            return {
              id: application.id,
              reference: application.reference_number,
              category: categoryMap[application.application_type],
              fullName: application.applicant_name,
              gender: typeof form.gender === "string" ? form.gender : "",
              phone: application.phone,
              email: application.email ?? "",
              state,
              branch,
              nin: detail?.nin ?? "",
              submittedAt: application.submitted_at,
              status: statusMap[application.status],
              sections: [{ title: "Application Details", rows: allRows }],
              health: healthRows,
              documents: fileRows.map(
                (document) => document.original_filename ?? document.document_type,
              ),
              documentRows: fileRows,
              notes: (notesByApplication.get(application.id) ?? []).map((note) => ({
                at: note.created_at,
                by: role,
                text: note.note,
              })),
            };
          }),
        );

        setAudit(
          logs.map((log) => ({
            at: log.created_at,
            by: "Super Administrator",
            action: log.action,
            target: log.entity_type + (log.entity_id ? ` · ${log.entity_id}` : ""),
          })),
        );

        if (
          detailsResult.error ||
          documentsResult.error ||
          healthResult.error ||
          auditResult.error
        ) {
          setDataError("Some restricted records could not be loaded for this role.");
        }
      } catch (error) {
        setDataError(error instanceof Error ? error.message : "Unable to load Supabase records.");
        setSubmissions([]);
        setPersonnelRows([]);
        setBranchRows([]);
      } finally {
        setLoading(false);
      }
    },
    [role],
  );

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setAuthError(
        "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the deployment environment.",
      );
      setLoading(false);
      return;
    }
    const supabase = getSupabaseClient();
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) void loadData(data.session);
      else setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) void loadData(nextSession);
      else {
        setRole("Read-only Officer");
        setSubmissions([]);
        setPersonnelRows([]);
        setBranchRows([]);
        setLoading(false);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [loadData]);

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthError("");
    let supabase;
    try {
      supabase = getSupabaseClient();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Supabase is not configured.");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    setAuthError("");
    let supabase;
    try {
      supabase = getSupabaseClient();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Supabase is not configured.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin`,
    });
    if (error) setAuthError(error.message);
    else
      setAuthError(
        "If an administrator account exists for that email, a recovery link has been sent.",
      );
  }, []);

  const log = useCallback(
    async (action: string, target: string) => {
      setAudit((a) => [{ at: new Date().toISOString(), by: role, action, target }, ...a]);
      if (!session) return;
      const supabase = getSupabaseClient();
      const { error } = await supabase.from("audit_logs").insert({
        actor_user_id: session.user.id,
        action,
        entity_type: "application",
        entity_id: target,
        details: { source: "admin-dashboard" },
      });
      if (error)
        setDataError(
          `The action completed, but the audit log could not be written: ${error.message}`,
        );
    },
    [role, session],
  );

  const getDocumentUrl = useCallback(
    async (document: ApplicationDocumentRow) => {
      if (!permissions[role].sensitive)
        throw new Error("This role cannot access application documents.");
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.storage
        .from(document.bucket_id)
        .createSignedUrl(document.storage_path, 300);
      if (error || !data?.signedUrl)
        throw new Error(error?.message ?? "Unable to open this document.");
      return data.signedUrl;
    },
    [role],
  );

  const value = useMemo<Store>(
    () => ({
      role,
      setRole,
      can: permissions[role],
      session,
      loading,
      authError,
      signIn,
      signOut,
      dataError,
      personnelRows,
      branchRows,
      submissions,
      audit,
      log,
      campDays,
      resetPassword,
      setCampDays: async (dates) => {
        if (!permissions[role].manageCampDates) return;
        const supabase = getSupabaseClient();
        const additions = dates.filter((date) => !campDays.includes(date));
        const removals = campDays.filter((date) => !dates.includes(date));
        for (const date of additions) {
          const { error } = await supabase.from("camp_dates").insert({
            camp_date: date,
            created_by: session?.user.id ?? null,
          });
          if (error) {
            setDataError(error.message);
            return;
          }
        }
        for (const date of removals) {
          const { error } = await supabase.from("camp_dates").delete().eq("camp_date", date);
          if (error) {
            setDataError(error.message);
            return;
          }
        }
        setCampDays(dates);
        await log(
          additions.length > 0 ? "Camp dates updated" : "Camp date removed",
          dates.join(", "),
        );
      },
      getDocumentUrl,
      resetPassword,
      updatePersonnel: async (id, changes) => {
        if (!permissions[role].manage) return;
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from("personnel")
          .update(changes)
          .eq("id", id)
          .select("id")
          .maybeSingle();
        if (error) {
          setDataError(error.message);
          return;
        }
        if (!data) {
          setDataError(
            "The personnel record was not updated. Your account may not have permission.",
          );
          return;
        }
        setPersonnelRows((rows) =>
          rows.map((row) =>
            row.id === id ? { ...row, ...changes, updated_at: new Date().toISOString() } : row,
          ),
        );
        await log("Personnel record updated", id);
      },
      saveBranch: async (branch) => {
        if (!permissions[role].manage) return;
        const supabase = getSupabaseClient();
        if (branch.id) {
          const { error } = await supabase
            .from("branches")
            .update({
              name: branch.name,
              location: branch.location,
              contact_phone: branch.contact_phone,
              is_active: branch.is_active,
            })
            .eq("id", branch.id);
          if (error) {
            setDataError(error.message);
            return;
          }
        } else {
          const { error } = await supabase.from("branches").insert({
            name: branch.name,
            location: branch.location,
            contact_phone: branch.contact_phone,
            is_active: branch.is_active ?? true,
          });
          if (error) {
            setDataError(error.message);
            return;
          }
        }
        await log(branch.id ? "Branch updated" : "Branch created", branch.name);
        const { data } = await supabase.from("branches").select("*").order("name");
        if (data) setBranchRows(data as BranchRow[]);
      },
      setStatus: async (id, status) => {
        if (!permissions[role].manage) return;
        const supabase = getSupabaseClient();
        const item = submissions.find((s) => s.id === id);
        if (item?.status === status) return;
        const dbStatus: Record<Status, ApplicationRow["status"]> = {
          Submitted: "submitted",
          "Under Review": "under_review",
          "Additional Information Required": "shortlisted",
          Approved: "approved",
          Rejected: "rejected",
        };
        const { data, error } = await supabase
          .from("applications")
          .update({
            status: dbStatus[status],
            reviewed_at: new Date().toISOString(),
            reviewed_by: session?.user.id ?? null,
          })
          .eq("id", id)
          .select("id")
          .maybeSingle();
        if (error) {
          setDataError(error.message);
          return;
        }
        if (!data) {
          setDataError(
            "The status was not saved. Your account may not have permission to review applications.",
          );
          return;
        }
        setSubmissions((list) => list.map((s) => (s.id === id ? { ...s, status } : s)));
        await log(`Status changed to “${status}”`, item?.reference ?? id);
        if (status === "Approved" && item?.category !== "volunteer") {
          const { error: personnelError } = await supabase.rpc(
            "approve_application_and_create_personnel",
            {
              p_application_id: id,
            },
          );
          if (personnelError) {
            setDataError(
              `The application was approved, but the personnel record could not be created: ${personnelError.message}`,
            );
          } else {
            await log("Personnel record created or confirmed", item?.reference ?? id);
          }
        }
        try {
          const { data, error: notificationError } = await supabase.functions.invoke(
            "notify-application-status",
            { body: { applicationId: id } },
          );
          if (notificationError || data?.success !== true) {
            setDataError(
              `Status updated, but the applicant was not notified. ${
                notificationError?.message ??
                (typeof data?.error === "string" ? data.error : "Please try again.")
              }`,
            );
          }
        } catch (error) {
          setDataError(
            `Status updated, but the applicant was not notified. ${
              error instanceof Error ? error.message : "Please try again."
            }`,
          );
        }
      },
      addNote: async (id, text) => {
        if (!permissions[role].manage) return;
        const supabase = getSupabaseClient();
        const item = submissions.find((s) => s.id === id);
        const { error } = await supabase.from("application_notes").insert({
          application_id: id,
          author_user_id: session?.user.id ?? null,
          note: text,
        });
        if (error) {
          setDataError(error.message);
          return;
        }
        setSubmissions((list) =>
          list.map((s) =>
            s.id === id
              ? {
                  ...s,
                  notes: [
                    ...s.notes,
                    { at: new Date().toISOString().slice(0, 10), by: role, text },
                  ],
                }
              : s,
          ),
        );
        await log("Internal note added", item?.reference ?? id);
      },
    }),
    [
      role,
      session,
      loading,
      authError,
      signIn,
      signOut,
      dataError,
      personnelRows,
      branchRows,
      submissions,
      audit,
      log,
      campDays,
      getDocumentUrl,
      resetPassword,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdmin(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useAdmin must be used inside AdminProvider");
  return s;
}
