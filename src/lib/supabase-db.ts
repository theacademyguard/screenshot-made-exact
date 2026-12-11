export interface BranchRow {
  id: string;
  name: string;
  location: string | null;
  contact_phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApplicationRow {
  id: string;
  reference_number: string;
  application_type: "recruitment" | "regularization" | "camp_volunteer";
  applicant_name: string;
  phone: string;
  email: string | null;
  branch_id: string | null;
  status:
    | "submitted"
    | "under_review"
    | "shortlisted"
    | "approved"
    | "rejected"
    | "withdrawn"
    | "completed";
  submitted_at: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApplicationDetailRow {
  application_id: string;
  form_data: Record<string, unknown>;
  nin: string;
  contains_health_information: boolean;
  consent_version: string;
  consented_at: string;
  created_at: string;
  updated_at: string;
}

export interface ApplicationDocumentRow {
  id: string;
  application_id: string;
  document_type: string;
  bucket_id: "application-documents" | "personnel-photos";
  storage_path: string;
  original_filename: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  uploaded_at: string;
}

export interface ApplicationHealthRow {
  application_id: string;
  health_data: Record<string, unknown>;
  explicit_consent: boolean;
  consented_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PersonnelRow {
  id: string;
  personnel_number: string;
  source_application_id: string | null;
  full_name: string;
  phone: string;
  email: string | null;
  branch_id: string | null;
  personnel_type: "member" | "regularized_member";
  status: "active" | "inactive" | "suspended" | "discharged";
  joined_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminProfileRow {
  user_id: string;
  full_name: string;
  role: "super_admin" | "admin" | "reviewer" | "records_officer";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditLogRow {
  id: number;
  actor_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface CampDateRow {
  id: string;
  camp_date: string;
  created_by: string | null;
  created_at: string;
}

export interface ApplicationNoteRow {
  id: string;
  application_id: string;
  author_user_id: string | null;
  note: string;
  created_at: string;
}
