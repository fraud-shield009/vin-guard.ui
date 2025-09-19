import { NextRequest, NextResponse } from "next/server";
import { secureRoute } from "@/lib/security";

export const runtime = "edge"; // remove if using Node runtime

async function run(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const vin = String(body?.vin || "").trim();

  if (!vin) return NextResponse.json({ ok: false, error: "missing_vin" }, { status: 400 });

  // TODO: call your Edge Function / Supabase:
  // const r = await fetch(process.env.VIN_GUARD_EDGE_URL!, {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json", "X-Partner-Key": process.env.VIN_GUARD_PARTNER_KEY! },
  //   body: JSON.stringify({ vin })
  // });
  // const data = await r.json();

  return NextResponse.json({
    ok: true,
    data: {
      vin,
      brand: "Unknown",
      odometer: null,
      flags: [],
      checkedAt: new Date().toISOString(),
    },
  });
}

export const POST = secureRoute(run, { requireHmac: false });
export const OPTIONS = () => new NextResponse(null, { status: 204 });
