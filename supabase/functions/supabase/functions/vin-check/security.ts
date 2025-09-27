export function requirePartnerKey(req: Request): Response | null {
  const expected = Deno.env.get("PARTNER_API_KEY") ?? "";
  const sent = req.headers.get("x-partner-key") ?? "";

  if (!expected) {
    return new Response(JSON.stringify({ ok: false, error: "server_not_configured" }), {
      status: 500, headers: { "content-type": "application/json" },
    });
  }
  if (sent !== expected) {
    return new Response(JSON.stringify({ ok: false, error: "unauthorized" }), {
      status: 401, headers: { "content-type": "application/json" },
    });
  }
  return null;
}

