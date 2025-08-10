// supabase/functions/form-submit/index.ts
// Secure endpoint for Lovable form submissions.
// - Validates payload
// - Upserts into law_sphere_signups by email (prevents duplicates)
// - Returns 200/400/500
// IMPORTANT: Deploy with `supabase functions deploy form-submit --no-verify-jwt`
//            or keep JWT on, and include an Authorization header from your site.

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

type Payload = {
  name?: string;
  email?: string;
  law_firm?: string;
  message?: string;
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!; // server-only

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

serve(async (req) => {
  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
    }

    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return new Response(JSON.stringify({ error: "Expected application/json" }), { status: 400 });
    }

    const body: Payload = await req.json();
    const name = (body.name || "").trim();
    const email = (body.email || "").toLowerCase().trim();
    const law_firm = (body.law_firm || "").trim();
    const message = (body.message || "").trim();

    if (!name || !email || !law_firm) {
      return new Response(JSON.stringify({ error: "Missing required fields: name, email, law_firm" }), { status: 400 });
    }
    if (!isValidEmail(email)) {
      return new Response(JSON.stringify({ error: "Invalid email" }), { status: 400 });
    }

    const { error } = await supabase
      .from("law_sphere_signups")
      .upsert(
        { name, email, law_firm, message: message || null },
        { onConflict: "email", ignoreDuplicates: false }
      );

    if (error) {
      // Unique violation: already exists
      if (error.message && error.message.toLowerCase().includes("duplicate")) {
        return new Response(JSON.stringify({ ok: true, duplicate: true }), { status: 200 });
      }
      console.error("DB error:", error);
      return new Response(JSON.stringify({ error: "Database error" }), { status: 500 });
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (e) {
    console.error("Unexpected error:", e);
    return new Response(JSON.stringify({ error: "Unexpected error" }), { status: 500 });
  }
});
