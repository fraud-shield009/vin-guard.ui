import { requirePartnerKey } from './security.ts';

Deno.serve(async (req) => {
  const guard = requirePartnerKey(req);
  if (guard) return guard;

  return new Response(JSON.stringify({ ok: true, msg: "vin-guard root function alive" }), {
    headers: { "content-type": "application/json" },
  });
});

