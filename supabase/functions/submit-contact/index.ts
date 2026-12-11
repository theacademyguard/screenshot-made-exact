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

const cleanText = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 32 * 1024) {
    return json({ error: "The message is too large." }, 413);
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    if (cleanText(body.website, 200) !== "") {
      return json({ error: "Invalid submission." }, 400);
    }

    const fullName = cleanText(body.fullName, 100);
    const phone = cleanText(body.phone, 20);
    const email = cleanText(body.email, 255);
    const subject = cleanText(body.subject, 150);
    const message = cleanText(body.message, 2000);

    if (!fullName || !email || !subject || !message) {
      return json({ error: "Please complete all required fields." }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return json({ error: "Please enter a valid email address." }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey =
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEYS");
    if (!supabaseUrl || !serviceKey) {
      return json({ error: "Contact service is not configured." }, 500);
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
    const { error } = await supabase.from("contact_messages").insert({
      full_name: fullName,
      phone: phone || null,
      email,
      subject,
      message,
      status: "submitted",
    });
    if (error) {
      console.error("Contact submission failed", error.message);
      return json({ error: "We could not receive your message. Please try again." }, 500);
    }

    return json({ success: true });
  } catch (error) {
    console.error("Contact submission failed", error);
    return json({ error: "We could not receive your message. Please try again." }, 400);
  }
});
