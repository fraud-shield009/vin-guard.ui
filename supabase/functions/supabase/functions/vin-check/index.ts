// supabase/functions/vin-check/index.ts
import { requirePartnerKey } from "./security.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type Out = { ok: boolean; error?: string };

Deno.serve(async (req) => {
  const guard = requirePartnerKey(req);
  if (guard) return guard;

  try {
    // read input
    const body = (await req.json().catch(() => ({}))) as { vin?: string; vehicleType?: string };
    const vin = (body?.vin ?? "").trim().toUpperCase();
    if (vin.length !== 17) {
      return Response.json({ ok: false, error: "invalid_vin" } satisfies Out, { status: 400 });
    }

    // call NHTSA (decode values)
    const url = `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValuesExtended/${encodeURIComponent(vin)}?format=json`;
    const resp = await fetch(url, { headers: { accept: "application/json" } });
    if (!resp.ok) return Response.json({ ok: false, error: "nhtsa_error" } satisfies Out, { status: 502 });
    const raw = await resp.json();
    const first = raw?.Results?.[0] ?? {};
    const status = first?.ErrorCode && first.ErrorCode !== "0" ? "flagged" : "clean";

    // save to DB so stats/history work
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    await sb.from("vin_check").insert({
      vin_number: vin,
      normalized_vin: vin,
      status,
      source: "nhtsa",
    });

    return Response.json({ ok: true, data: first } as const, { headers: { "content-type": "application/json" } });
  } catch (err) {
    return Response.json({ ok: false, error: "unknown_error" } satisfies Out, { status: 500 });
  }
});

