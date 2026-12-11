import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const statusCopy: Record<string, { label: string; message: string }> = {
  submitted: {
    label: "Submitted",
    message: "We have received your application.",
  },
  under_review: {
    label: "Under Review",
    message: "Your application is being reviewed. No action is needed at this time.",
  },
  shortlisted: {
    label: "Additional Information Required",
    message:
      "We need additional information to continue reviewing your application. Please contact Academy Guards and quote your application reference.",
  },
  approved: {
    label: "Approved",
    message:
      "Your application has been approved. Academy Guards will share any next steps separately.",
  },
  rejected: {
    label: "Not approved",
    message:
      "We are sorry to inform you that your application has not been approved. Please contact Academy Guards if you have questions.",
  },
  withdrawn: {
    label: "Withdrawn",
    message: "Your application has been marked as withdrawn.",
  },
  completed: {
    label: "Completed",
    message: "Your application process has been completed.",
  },
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return json({ error: "Authentication is required." }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }
  const applicationId = typeof body.applicationId === "string" ? body.applicationId.trim() : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(applicationId)) {
    return json({ error: "A valid application is required." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!supabaseUrl || !serviceKey) {
    console.error("Status notification service is missing Supabase configuration.");
    return json({ error: "Status notification service is not configured." }, 503);
  }

  let secretKey = serviceKey;
  try {
    const parsed = JSON.parse(serviceKey) as { default?: string };
    secretKey = parsed.default ?? serviceKey;
  } catch {
    // The environment value is already a raw secret key.
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) {
    return json({ error: "Your session is invalid or expired." }, 401);
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("role,is_active")
    .eq("user_id", authData.user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Unable to verify status notification permissions", profileError.message);
    return json({ error: "Unable to verify administrator permissions." }, 500);
  }
  if (!profile?.is_active || !["super_admin", "admin", "reviewer"].includes(profile.role)) {
    return json({ error: "You cannot send application status notifications." }, 403);
  }

  const { data: application, error: applicationError } = await supabase
    .from("applications")
    .select("id,reference_number,applicant_name,email,status,reviewed_by")
    .eq("id", applicationId)
    .maybeSingle();
  if (applicationError) {
    console.error("Unable to load application for status notification", applicationError.message);
    return json({ error: "Unable to load the application." }, 500);
  }
  if (!application) {
    return json({ error: "Application not found." }, 404);
  }
  if (application.reviewed_by !== authData.user.id) {
    return json({ error: "The application status was not changed by your account." }, 403);
  }
  if (!application.email?.trim()) {
    return json({ error: "The applicant has no email address on their application." }, 422);
  }

  const copy = statusCopy[application.status];
  if (!copy) {
    console.error("Unsupported application status for notification", application.status);
    return json({ error: "This application status cannot be emailed." }, 422);
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("STATUS_NOTIFICATION_FROM");
  if (!resendApiKey || !from) {
    console.error("Status notification service is missing Resend configuration.");
    return json({ error: "Applicant email notifications are not configured yet." }, 503);
  }

  const name = escapeHtml(application.applicant_name);
  const reference = escapeHtml(application.reference_number);
  const subject = `Application update: ${copy.label} (${application.reference_number})`;
  const text = [
    `Hello ${application.applicant_name},`,
    "",
    copy.message,
    "",
    `Application reference: ${application.reference_number}`,
    `Status: ${copy.label}`,
    "",
    "Please keep this reference for any enquiries.",
    "Academy Guards",
  ].join("\n");
  const html = `
    <p>Hello ${name},</p>
    <p>${escapeHtml(copy.message)}</p>
    <p><strong>Application reference:</strong> ${reference}<br />
    <strong>Status:</strong> ${escapeHtml(copy.label)}</p>
    <p>Please keep this reference for any enquiries.</p>
    <p>Academy Guards</p>
  `;

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [application.email],
        subject,
        text,
        html,
      }),
    });
  } catch (error) {
    console.error(
      "Applicant status email request failed",
      error instanceof Error ? error.message : "Unknown network error",
    );
    return json({ error: "The applicant email could not be sent." }, 502);
  }

  if (!response.ok) {
    console.error("Resend rejected an applicant status email", response.status);
    return json({ error: "The applicant email could not be sent." }, 502);
  }

  return json({ success: true });
});
