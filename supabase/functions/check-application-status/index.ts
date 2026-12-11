import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: Record<string, unknown>, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Cache-Control": "no-store",
      "Content-Type": "application/json",
      ...extraHeaders,
    },
  });

function getClientIp(request: Request): string {
  const trustedIp = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip");
  if (trustedIp) return trustedIp.trim();
  return request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
}

async function hashClientIp(ip: string, key: string): Promise<string> {
  const encoder = new TextEncoder();
  const hmacKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", hmacKey, encoder.encode(ip)));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 1024) {
    return json({ error: "Request is too large." }, 413);
  }

  let reference: string;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    reference = typeof body.reference === "string" ? body.reference.trim().toUpperCase() : "";
  } catch {
    return json({ error: "Enter a valid reference number." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!supabaseUrl || !serviceKey) {
    console.error("Application status lookup is missing Supabase configuration.");
    return json({ error: "Status lookup is temporarily unavailable." }, 503);
  }

  let secretKey = serviceKey;
  try {
    const parsed = JSON.parse(serviceKey) as { default?: string };
    secretKey = parsed.default ?? serviceKey;
  } catch {
    // The environment value is already a raw secret key.
  }

  try {
    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const ipHash = await hashClientIp(getClientIp(request), secretKey);
    const { data: allowed, error: rateLimitError } = await supabase.rpc(
      "consume_application_status_lookup",
      { p_ip_hash: ipHash },
    );
    if (rateLimitError) {
      console.error("Application status rate limit check failed", rateLimitError.message);
      return json({ error: "Status lookup is temporarily unavailable." }, 503);
    }
    if (allowed !== true) {
      return json(
        { error: "Too many attempts. Please wait a few minutes before trying again." },
        429,
        { "Retry-After": "900" },
      );
    }

    if (!/^AG-(REC|REG|VOL)-\d{8}-[A-HJ-NP-Z2-9]{6}$/.test(reference)) {
      return json(
        { error: "We could not find an application with that reference. Check it and try again." },
        404,
      );
    }

    const { data: application, error } = await supabase
      .from("applications")
      .select("status")
      .eq("reference_number", reference)
      .maybeSingle();
    if (error) {
      console.error("Unable to look up application status", error.message);
      return json({ error: "Status lookup is temporarily unavailable." }, 503);
    }
    if (!application) {
      return json(
        { error: "We could not find an application with that reference. Check it and try again." },
        404,
      );
    }

    return json({ status: application.status });
  } catch (error) {
    console.error(
      "Application status lookup failed",
      error instanceof Error ? error.message : "Unknown error",
    );
    return json({ error: "Status lookup is temporarily unavailable." }, 503);
  }
});
