import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);

const PARTNER_API_KEY =
  process.env.VIN_GUARD_PARTNER_KEY ?? process.env.VIN_FRAUD_PARTNER_KEY;

const HMAC_SECRET =
  process.env.VIN_GUARD_HMAC_SECRET ?? process.env.VIN_FRAUD_HMAC_SECRET;

export function withCors(res: NextResponse, req: NextRequest) {
  const origin = req.headers.get("origin") || "";
  const allow = ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes(origin);
  if (allow) {
    res.headers.set("Access-Control-Allow-Origin", origin || "*");
    res.headers.set("Vary", "Origin");
  }
  res.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Partner-Key,X-Signature,X-TS");
  res.headers.set("Access-Control-Max-Age", "86400");
  return res;
}

const hits = new Map<string, { count: number; ts: number }>();
export function rateLimit(key: string, windowMs = 60_000, max = 60) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now - entry.ts > windowMs) {
    hits.set(key, { count: 1, ts: now });
    return { ok: true };
  }
  entry.count++;
  if (entry.count > max) return { ok: false };
  return { ok: true };
}

export function requireApiKey(req: NextRequest): { ok: boolean; reason?: string } {
  const key = req.headers.get("x-partner-key") || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!PARTNER_API_KEY) return { ok: false, reason: "server_misconfig" };
  if (!key) return { ok: false, reason: "missing_key" };
  if (key !== PARTNER_API_KEY) return { ok: false, reason: "bad_key" };
  return { ok: true };
}

export async function verifyHmac(req: NextRequest): Promise<{ ok: boolean; reason?: string }> {
  if (!HMAC_SECRET) return { ok: true }; // disabled if not set
  const sig = req.headers.get("x-signature");
  const ts = req.headers.get("x-ts");
  if (!sig || !ts) return { ok: false, reason: "missing_sig" };
  const body = await req.clone().text();
  const msg = `${ts}.${body}`;
  const digest = crypto.createHmac("sha256", HMAC_SECRET).update(msg).digest("hex");
  const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(digest));
  return ok ? { ok: true } : { ok: false, reason: "bad_sig" };
}

export function jsonError(code: number, message: string, extra: Record<string, any> = {}) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status: code });
}

export function secureRoute(
  handler: (req: NextRequest) => Promise<NextResponse> | NextResponse,
  opts?: { rate?: { windowMs?: number; max?: number }; requireHmac?: boolean }
) {
  return async (req: NextRequest) => {
    if (req.method === "OPTIONS") return withCors(new NextResponse(null, { status: 204 }), req);

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rl = rateLimit(ip, opts?.rate?.windowMs ?? 60_000, opts?.rate?.max ?? 60);
    if (!rl.ok) return withCors(jsonError(429, "rate_limited"), req);

    const keyCheck = requireApiKey(req);
    if (!keyCheck.ok) return withCors(jsonError(401, "unauthorized", { reason: keyCheck.reason }), req);

    if (opts?.requireHmac) {
      const h = await verifyHmac(req);
      if (!h.ok) return withCors(jsonError(401, "unauthorized", { reason: h.reason }), req);
    }

    const res = await handler(req);
    return withCors(res, req);
  };
}
