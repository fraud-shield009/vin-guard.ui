// supabase/functions/vin-check/index.ts

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// security: same x-api-key you already use on this function
const EDGE_API_KEY = Deno.env.get("EDGE_API_KEY")!;

// service-role client so writes bypass RLS
const sb = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

serve(async (req: Request) => {
  // ---- API key guard (keep your security) ----
  const key = req.headers.get("x-api-key");
  if (!key || key !== EDGE_API_KEY) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // ---- input ----
    const { vin, vehicleType = "car" } = await req.json();

    // ---- NHTSA decode ----
    const resp = await fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/${encodeURIComponent(
        vin
      )}?format=json`
    );
    const raw = await resp.json();
    const first = raw?.Results?.[0] ?? {};

    // ---- simple MVP status ----
    const status =
      first?.ErrorCode && first.ErrorCode !== "0" ? "flagged" : "clean";

    // ---- upsert into public.vin_check ----
    await sb.from("vin_check").upsert({
      vin_number: vin,
      status,               // 'clean' | 'flagged'
      source: "nhtsa",
      is_synthetic: false,
      last_seen_at: new Date().toISOString(),
    });

    // ---- response ----
    return new Response(
      JSON.stringify({ vin, vehicleType, status, decoded: first }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});

