import { requirePartnerKey, json } from "./security.ts";

type Out = { ok: boolean; data?: unknown; error?: string };

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") return json<Out>({ ok: false, error: "method_not_allowed" }, 405);
  if (!(await requirePartnerKey(req))) return json<Out>({ ok: false, error: "unauthorized" }, 401);

  try {
    const body = await req.json().catch(() => ({}));
    const vin = String((body as any)?.vin ?? "").trim().toUpperCase();
    if (!vin) return json<Out>({ ok: false, error: "invalid_vin" }, 400);

    const base = Deno.env.get("VIN_EDGE_URL") ?? "";
    const partnerKey = Deno.env.get("PARTNER_API_KEY") ?? "";
    if (!base) return json<Out>({ ok: false, error: "missing_edge_url" }, 500);

    const url = `${base}/vehicle-stats`;
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-partner-key": partnerKey,
      },
      body: JSON.stringify({ vin }),
    });

    const data = await r.json().catch(() => null);
    if (!r.ok) return json<Out>({ ok: false, error: (data as any)?.error ?? `edge_${r.status}` }, r.status);
    return json<Out>({ ok: true, data });
  } catch (err: any) {
    return json<Out>({ ok: false, error: String(err?.message ?? err) }, 500);
  }
}

