// supabase/functions/_shared/utils/security.ts

export function requirePartnerKey(req: Request): Response | null {
  const sent = req.headers.get("x-partner-key")?.trim();
  const expected = Deno.env.get("VIN_GUARD_PARTNER_KEY")?.trim();
  if (!sent || !expected || sent !== expected) {
    return new Response(JSON.stringify({ ok: false, error: "unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
  return null; // ✅ authorized
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

