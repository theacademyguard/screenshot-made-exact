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
    headers: { ...corsHeaders, "Cache-Control": "no-store", "Content-Type": "application/json" },
  });

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png"]);
const DOC_TYPES = new Set(["image/jpeg", "image/png", "application/pdf"]);
const prefixes = { recruitment: "REC", regularization: "REG", volunteer: "VOL" } as const;

function makeReference(prefix: string): string {
  const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  let code = "";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const byte of bytes) code += ALPHABET[byte % ALPHABET.length];
  return `AG-${prefix}-${ymd}-${code}`;
}

function cleanText(value: unknown, max = 200): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Invalid form submission." }, 400);
  }

  const payloadText = form.get("payload");
  if (typeof payloadText !== "string") return json({ error: "Invalid application payload." }, 400);

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(payloadText);
  } catch {
    return json({ error: "Invalid application payload." }, 400);
  }

  const formType = payload._formType;
  if (formType !== "recruitment" && formType !== "regularization" && formType !== "volunteer") {
    return json({ error: "A valid application type is required." }, 400);
  }
  const nin = cleanText(payload.nin, 11);
  if (!/^\d{11}$/.test(nin)) return json({ error: "NIN must be exactly 11 digits." }, 400);
  const fullName = cleanText(payload.fullName, 200);
  const phone = cleanText(payload.phone, 30);
  if (!fullName) return json({ error: "Full name is required." }, 400);
  if (!/^\+?[\d\s()-]{10,15}$/.test(phone)) return json({ error: "A valid phone number is required." }, 400);

  const email = cleanText(payload.email, 255);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return json({ error: "A valid email address is required." }, 400);
  }

  const startedAt = Number(payload._startedAt);
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 1500) {
    return json({ error: "Please review the form before submitting." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!supabaseUrl || !serviceKey) {
    console.error("Application submission is missing Supabase configuration.");
    return json({ error: "Application submission is temporarily unavailable." }, 503);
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
  const { data: duplicate, error: duplicateError } = await supabase
    .from("application_details")
    .select("application_id")
    .eq("nin", nin)
    .limit(1);
  if (duplicateError) {
    console.error("Duplicate application check failed", duplicateError.message);
    return json({ error: "Unable to submit this application right now." }, 503);
  }
  if ((duplicate?.length ?? 0) > 0) {
    return json({ error: "An application has already been submitted with this NIN." }, 409);
  }

  const uploaded: { path: string; row: Record<string, unknown> }[] = [];
  try {
    for (const [key, value] of form.entries()) {
      if (!key.startsWith("file:")) continue;
      const documentType = key.slice(5);
      if (!(value instanceof File)) continue;
      if (value.size > MAX_FILE_BYTES) {
        return json({ error: `${documentType}: this file is larger than 5 MB.` }, 400);
      }
      const isPhoto = documentType === "passportPhoto";
      if (isPhoto ? !IMAGE_TYPES.has(value.type) : !DOC_TYPES.has(value.type)) {
        return json({ error: `${documentType}: this file type is not accepted.` }, 400);
      }
      const safeName = value.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-180);
      const path = `pending/${crypto.randomUUID()}/${documentType}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from("application-documents")
        .upload(path, value, { contentType: value.type, upsert: false });
      if (uploadError) throw new Error(uploadError.message);
      uploaded.push({
        path,
        row: {
          document_type: documentType,
          bucket_id: "application-documents",
          storage_path: path,
          original_filename: value.name,
          mime_type: value.type,
          file_size_bytes: value.size,
        },
      });
    }

    const reference = makeReference(prefixes[formType]);
    const healthConsent = payload.healthConsent === "I consent";
    const healthData: Record<string, unknown> = {};
    if (healthConsent) {
      for (const key of ["medicalCondition", "medicalDetails", "disability", "disabilityDetails", "bloodGroup", "genotype", "physicallyFit"]) {
        if (payload[key] !== undefined) healthData[key] = payload[key];
      }
    }

    const { data, error } = await supabase.rpc("submit_application", {
      p_reference_number: reference,
      p_application_type: formType,
      p_applicant_name: fullName,
      p_phone: phone,
      p_email: email || null,
      p_form_data: payload,
      p_nin: nin,
      p_health_data: healthData,
      p_health_consent: healthConsent,
    });
    if (error) {
      if (error.message.toLowerCase().includes("duplicate")) {
        return json({ error: "An application has already been submitted with this NIN." }, 409);
      }
      throw new Error(error.message);
    }
    const applicationId = typeof data === "string" ? data : (data as { id?: string })?.id;
    if (!applicationId) throw new Error("Submission did not return an application ID.");

    for (const item of uploaded) {
      const { error: documentError } = await supabase.from("application_documents").insert({
        application_id: applicationId,
        ...item.row,
      });
      if (documentError) throw new Error(documentError.message);
    }

    return json({ success: true, reference });
  } catch (error) {
    await Promise.all(
      uploaded.map((item) => supabase.storage.from("application-documents").remove([item.path])),
    );
    console.error("Application submission failed", error instanceof Error ? error.message : error);
    return json(
      { error: "We could not submit your application. Please try again; no payment or fee is required." },
      500,
    );
  }
});
