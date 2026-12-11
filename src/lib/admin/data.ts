// SAMPLE DATA ONLY — fictional records for previewing the admin area. No real submissions.
export const STATUSES = ["Submitted", "Under Review", "Additional Information Required", "Approved", "Rejected"] as const;
export type Status = (typeof STATUSES)[number];
export type Category = "recruitment" | "regularization" | "volunteer";
export const ROLES = ["Super Administrator", "Reviewing Officer", "Read-only Officer"] as const;
export type Role = (typeof ROLES)[number];

export const permissions: Record<Role, { sensitive: boolean; manage: boolean; export: boolean }> = {
  "Super Administrator": { sensitive: true, manage: true, export: true },
  "Reviewing Officer": { sensitive: true, manage: true, export: false },
  "Read-only Officer": { sensitive: false, manage: false, export: false },
};

export interface Note { at: string; by: Role; text: string }
export interface Submission {
  id: string; reference: string; category: Category; fullName: string; gender: string; phone: string; email: string;
  state: string; branch: string; nin: string; submittedAt: string; status: Status;
  sections: { title: string; rows: [string, string][] }[];
  health: [string, string][] | null;
  documents: string[];
  documentRows?: import("@/lib/supabase-db").ApplicationDocumentRow[];
  notes: Note[];
}
export interface Person { id: string; fullName: string; branch: string; position: string; phone: string; email: string; status: "Active" | "On Leave" | "Inactive"; joined: string; state: string }

const NAMES = ["Abdullahi Musa", "Aisha Bello", "Ibrahim Lawal", "Fatima Yusuf", "Sulaiman Adeyemi", "Khadijah Olatunji", "Yusuf Abubakar", "Maryam Salisu", "Ismail Ogunleye", "Zainab Ahmed", "Hamzah Balogun", "Ruqayyah Sanni", "Umar Danjuma", "Halima Akinola", "Bashir Oladipo", "Hafsah Garba", "Mustapha Raji", "Sumayyah Idris", "Nuhu Adebayo", "Rahmah Kareem"] as const;
const STATES = ["Lagos", "Ogun", "Oyo", "Kwara", "Kano", "Osun", "Kaduna", "FCT - Abuja"] as const;
export const BRANCHES = ["Lagos Central", "Ikeja", "Abeokuta", "Ibadan", "Ilorin", "Kano"] as const;
const FLOW: Status[] = ["Submitted", "Submitted", "Under Review", "Approved", "Additional Information Required", "Under Review", "Rejected", "Submitted", "Approved"];
const POSITIONS = ["Guard", "Guard", "Unit Leader", "Guard", "Branch Coordinator", "Guard", "Training Officer"] as const;

const pick = <T,>(arr: readonly T[], i: number): T => arr[i % arr.length] as T;
const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const day = (i: number) => `2026-${i < 10 ? "12" : "11"}-${pad(i < 10 ? 10 - i : 30 - ((i - 10) % 28))}`;

function build(category: Category, prefix: string, count: number, offset: number): Submission[] {
  return Array.from({ length: count }, (_, i) => {
    const n = i + offset;
    const fullName = pick(NAMES, n * 3 + 1);
    const date = day(i);
    const base: [string, string][] = [["Gender", n % 3 === 1 ? "Female" : "Male"], ["State", pick(STATES, n)], ["Phone", `0800 000 ${pad(1000 + n * 7, 4)}`]];
    const sections: Submission["sections"] =
      category === "recruitment"
        ? [
            { title: "Personal Information", rows: [...base, ["Nationality", "Nigerian"]] },
            { title: "Education & Employment", rows: [["Highest qualification", pick(["Secondary", "OND", "HND", "Bachelor's Degree"], n)], ["Employment status", pick(["Employed", "Self-employed", "Unemployed"], n)]] },
            { title: "Security Background", rows: [["Previously served in", pick(["None", "Vigilante", "Private Security Company", "None"], n)]] },
            { title: "Availability", rows: [["Can work", pick(["Day Shift, Weekends", "Night Shift", "Day Shift, Night Shift, Holidays"], n)], ["Preferred deployment area", pick(STATES, n)]] },
          ]
        : category === "regularization"
          ? [
              { title: "Personal Information", rows: base },
              { title: "Organisational Information", rows: [["Branch or unit", pick(BRANCHES, n)], ["Position", pick(POSITIONS, n)]] },
              { title: "Affiliation", rows: [["Current affiliation", pick(["None", "None", "Private security agency/company", "NSCDC"], n)]] },
            ]
          : [
              { title: "Personal Information", rows: base },
              { title: "Camp Availability", rows: [["Available days", pick(["All camp days", "Some camp days"], n)], ["Duty", pick(["Day duty", "Night duty", "Both"], n)]] },
              { title: "Emergency Contact", rows: [["Name", pick(NAMES, n * 5 + 2)], ["Relationship", pick(["Brother", "Sister", "Parent", "Spouse"], n)]] },
            ];
    return {
      id: `${prefix}-${pad(i + 1, 3)}`,
      reference: `AG-${prefix}-${date.replace(/-/g, "")}-S${pad(n + 11, 3)}MP`,
      category, fullName,
      gender: n % 3 === 1 ? "Female" : "Male",
      phone: `0800 000 ${pad(1000 + n * 7, 4)}`,
      email: `${fullName.toLowerCase().replace(" ", ".")}@example.com`,
      state: pick(STATES, n), branch: pick(BRANCHES, n),
      nin: `000000${pad(10000 + n * 137, 5)}`,
      submittedAt: date, status: pick(FLOW, n), sections,
      health: category === "recruitment" ? [["Medical condition", n % 5 === 0 ? "Yes — details provided" : "No"], ["Blood group", pick(["O+", "A+", "B+"], n)], ["Physically fit for duty", "Yes"]] : null,
      documents: category === "recruitment" ? ["Passport photograph", "National ID", "Educational certificate"] : ["Passport photograph", "Means of identification"],
      notes: n % 4 === 2 ? [{ at: date, by: "Reviewing Officer", text: "Sample note: identity document checked against details provided." }] : [],
    };
  });
}

export const initialSubmissions: Submission[] = [...build("recruitment", "REC", 14, 0), ...build("regularization", "REG", 10, 20), ...build("volunteer", "VOL", 12, 40)];

export const personnel: Person[] = Array.from({ length: 18 }, (_, i) => {
  const fullName = pick(NAMES, i * 7 + 3);
  return {
    id: `AG-P-${pad(i + 1, 4)}`, fullName, branch: pick(BRANCHES, i), position: pick(POSITIONS, i),
    phone: `0800 000 ${pad(2000 + i * 11, 4)}`, email: `${fullName.toLowerCase().replace(" ", ".")}@example.com`,
    status: i % 9 === 4 ? "On Leave" : i % 11 === 7 ? "Inactive" : "Active",
    joined: `${2019 + (i % 6)}-0${1 + (i % 9)}-15`, state: pick(STATES, i),
  };
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1] ?? ""} ${y ?? ""}`;
}
export const categoryLabel: Record<Category, string> = { recruitment: "Recruitment", regularization: "Regularization", volunteer: "Camp Volunteer" };
export const initials = (name: string) => name.split(" ").map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase();
