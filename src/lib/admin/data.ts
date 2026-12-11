export const STATUSES = [
  "Submitted",
  "Under Review",
  "Additional Information Required",
  "Approved",
  "Rejected",
] as const;
export type Status = (typeof STATUSES)[number];
export type Category = "recruitment" | "regularization" | "volunteer";

export const ROLES = ["Super Administrator", "Reviewing Officer", "Read-only Officer"] as const;
export type Role = (typeof ROLES)[number];

export const permissions: Record<
  Role,
  { sensitive: boolean; manage: boolean; manageCampDates: boolean; export: boolean }
> = {
  "Super Administrator": { sensitive: true, manage: true, manageCampDates: true, export: true },
  "Reviewing Officer": { sensitive: true, manage: true, manageCampDates: false, export: false },
  "Read-only Officer": { sensitive: false, manage: false, manageCampDates: false, export: false },
};

export interface Note {
  at: string;
  by: Role;
  text: string;
}

export interface Submission {
  id: string;
  reference: string;
  category: Category;
  fullName: string;
  gender: string;
  phone: string;
  email: string;
  state: string;
  branch: string;
  nin: string;
  submittedAt: string;
  status: Status;
  sections: { title: string; rows: [string, string][] }[];
  health: [string, string][] | null;
  documents: string[];
  documentRows?: import("@/lib/supabase-db").ApplicationDocumentRow[];
  notes: Note[];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1] ?? ""} ${y ?? ""}`;
}

export const categoryLabel: Record<Category, string> = {
  recruitment: "Recruitment",
  regularization: "Regularization",
  volunteer: "Camp Volunteer",
};

export const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
