// Pure rules for the three application forms: visibility, validation, references.
export interface FileValue {
  name: string;
  size: number;
  type: string;
  previewUrl: string | null;
  file?: File;
}
export type Value = string | boolean | string[] | FileValue | null;
export type Values = Record<string, Value>;

export type FieldType =
  | "text" | "email" | "tel" | "number" | "date" | "textarea" | "select"
  | "radio" | "checkbox" | "checkboxGroup" | "file" | "nin" | "age";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly string[];
  help?: string;
  wide?: boolean;
  pastOnly?: boolean;
  ageFrom?: string;
  accept?: readonly string[];
  showIf?: (v: Values) => boolean;
  defaultValue?: string;
}

export interface Notice {
  title: string;
  paragraphs: readonly string[];
}

export interface Step {
  letter: string;
  title: string;
  description?: string;
  notice?: Notice;
  emptyNote?: string;
  fields: Field[];
}

export interface FormConfig {
  key: "recruitment" | "regularization" | "volunteer";
  prefix: string;
  title: string;
  eyebrow: string;
  intro: string;
  steps: Step[];
}

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png"] as const;
export const DOC_TYPES = ["image/jpeg", "image/png", "application/pdf"] as const;

export function isEmpty(v: Value | undefined): boolean {
  if (v === undefined || v === null || v === false) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  return false;
}

export function isFile(v: Value | undefined): v is FileValue {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function visibleFields(step: Step, values: Values): Field[] {
  return step.fields.filter((f) => !f.showIf || f.showIf(values));
}

export function validateField(field: Field, value: Value | undefined, today: string): string | null {
  if (field.type === "age") return null;
  if (isEmpty(value)) {
    if (!field.required) return null;
    if (field.type === "checkbox") return "Please tick this box to continue.";
    if (field.type === "file") return "Please upload this file.";
    if (field.type === "checkboxGroup" || field.type === "radio" || field.type === "select")
      return "Please select an option.";
    return "This field is required.";
  }
  const s = typeof value === "string" ? value.trim() : "";
  switch (field.type) {
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 255 ? null : "Enter a valid email address.";
    case "tel": {
      const digits = s.replace(/\D/g, "");
      return /^\+?[\d\s()-]+$/.test(s) && digits.length >= 10 && digits.length <= 15
        ? null
        : "Enter a valid phone number, for example 0802 000 0000.";
    }
    case "nin":
      return /^\d{11}$/.test(s) ? null : "NIN must be exactly 11 digits.";
    case "number":
      return /^\d{1,3}$/.test(s) ? null : "Enter a whole number.";
    case "date":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return "Enter a valid date.";
      return field.pastOnly && s > today ? "This date cannot be in the future." : null;
    case "text":
      return s.length > 200 ? "Please keep this under 200 characters." : null;
    case "textarea":
      return s.length > 2000 ? "Please keep this under 2,000 characters." : null;
    case "file": {
      if (!isFile(value)) return "Please upload this file.";
      if (value.size > MAX_FILE_BYTES) return "This file is larger than 5 MB.";
      const accept = field.accept ?? DOC_TYPES;
      return accept.includes(value.type) ? null : "This file type is not accepted.";
    }
    default:
      return null;
  }
}

export function validateStep(step: Step, values: Values, today: string): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of visibleFields(step, values)) {
    const e = validateField(f, values[f.name], today);
    if (e) errors[f.name] = e;
  }
  return errors;
}

export function ageFromDob(dob: Value | undefined, today: string): number | null {
  if (typeof dob !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || dob > today) return null;
  const [y, m, d] = dob.split("-").map(Number) as [number, number, number];
  const [ty, tm, td] = today.split("-").map(Number) as [number, number, number];
  return ty - y - (tm < m || (tm === m && td < d) ? 1 : 0);
}

// "None" is exclusive: choosing it clears the rest, and choosing anything else clears it.
export function toggleOption(current: string[], option: string): string[] {
  if (current.includes(option)) return current.filter((o) => o !== option);
  if (option === "None") return ["None"];
  return [...current.filter((o) => o !== "None"), option];
}

export function maskNin(nin: string): string {
  return nin.length <= 4 ? "•".repeat(nin.length) : "•".repeat(nin.length - 4) + nin.slice(-4);
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function makeReference(prefix: string, date: Date, random: () => number): string {
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, "");
  let code = "";
  for (let i = 0; i < 6; i++) code += ALPHABET[Math.floor(random() * ALPHABET.length)] ?? "X";
  return `AG-${prefix}-${ymd}-${code}`;
}
