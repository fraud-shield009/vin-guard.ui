// supabase/functions/vin-guard/security.ts
export function requirePartnerKey(req: Request) {
  const expected = Deno.env.get("PARTNER_API_KEY") ?? "";
  const got = req.headers.get("x-partner-key") ?? "";
  if (!expected || got !== expected) {
    return new Response(JSON.stringify({ ok: false, error: "unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
  return null;
}

