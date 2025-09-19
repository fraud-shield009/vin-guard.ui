// supabase/functions/vin_check/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Supabase client with Service Role Key (needed for upserts)
const sb = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

serve(async (req: Request) => {
  try {
    const { vin, vehicleType } = await req.json();

    // call NHTSA
    const resp = await fetch(
      `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/${vin}?format=json`
    );
    const raw = await resp.json();
    const row = raw?.Results?.[0] || {};

    // simple status for MVP
    const status =
      row?.ErrorCode && row.ErrorCode !== "0" ? "flagged" : "clean";

    // save to your DB
    await sb.from("vin_check").upsert(
      {
        vin_number: vin,
        status,
        source: "nhtsa",
        is_synthetic: false,
        last_seen_at: new Date().toISOString(),
      },
      { onConflict: "normalized_vin" }
    );

    return new Response(
      JSON.stringify({ vin, vehicleType, decoded: row, status }),
      { headers: { "Content-Type": "application/json" }, status: 200 }
    );
  } catch (err: any) {
    console.error(err);
    return new Response(JSON.stringify({ error: String(err?.message || err) }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});
