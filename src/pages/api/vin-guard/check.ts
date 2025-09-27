// src/pages/api/vin-guard/check.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { requirePartnerKey } from '@/utils/security';
// import supabaseAdmin from '@/lib/supabaseAdmin'; // ready for later saves

type Out = { ok: boolean; data?: any; error?: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse<Out>) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  if (!requirePartnerKey(req, res)) return;

  try {
    const vin = String((req.body as any)?.vin || '').trim().toUpperCase();
    if (!vin || vin.length < 11) return res.status(400).json({ ok: false, error: 'invalid_vin' });

    const url = process.env.VIN_EDGE_URL;              // your Supabase Edge Function URL
    const apiKey = process.env.PARTNER_API_KEY || '';  // if your function needs a key
    if (!url) return res.status(500).json({ ok: false, error: 'missing_edge_url' });

    // Call your edge function (which talks to NHTSA)
    const r = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({ vin }),
    });

    if (!r.ok) {
      const text = await r.text().catch(() => '');
      return res.status(502).json({ ok: false, error: `edge_failed: ${r.status} ${text}` });
    }

    const data = await r.json().catch(() => ({}));

    // (Optional) Save to Supabase here with supabaseAdmin if you want.

    return res.status(200).json({ ok: true, data });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err?.message || 'unknown_error' });
  }
}

