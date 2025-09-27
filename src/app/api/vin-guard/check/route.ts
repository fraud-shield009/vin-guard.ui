import { NextRequest, NextResponse } from "next/server";
import { secureRoute } from "@/lib/security";

export const runtime = "edge"; // ok to keep

async function run(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const vin = String(body?.vin || "").trim();
  if (!vin) return NextResponse.json({ ok: false, error: "missing_vin" }, { status: 400 });

  const EDGE_URL = process.env.VIN_GUARD_EDGE_URL;
  const PARTNER  = process.env.VIN_GUARD_PARTNER_KEY ?? process.env.VIN_FRAUD_PARTNER_KEY;
  const HMAC     = process.env.VIN_GUARD_HMAC_SECRET ?? process.env.VIN_FRAUD_HMAC_SECRET;

  if (!EDGE_URL || !PARTNER) {
    return NextResponse.json({ ok: false, error: "server_misconfig" }, { status: 500 });
  }

  // Sign request from Next -> Supabase (HMAC optional)
  const payload = JSON.stringify({ vin });
  const ts = Date.now().toString();

  let signature = "";
  if (HMAC) {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(HMAC),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const raw = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(`${ts}.${payload}`)
    );
    signature = Array.from(new Uint8Array(raw))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  }

  const r = await fetch(EDGE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Partner-Key": PARTNER,
      ...(signature ? { "X-Signature": signature, "X-TS": ts } : {}),
    },
    body: payload,
    cache: "no-store",
  });

  const j = await r.json().catch(() => ({}));
  if (!r.ok || j?.ok === false) {
    return NextResponse.json({ ok: false, error: j?.error || `edge_${r.status}` }, { status: r.status });
  }
  return NextResponse.json(j);
}

// IMPORTANT: client -> Next.js should NOT require HMAC
export const POST = secureRoute(run, { requireHmac: false });
export const OPTIONS = () => new NextResponse(null, { status: 204 });

