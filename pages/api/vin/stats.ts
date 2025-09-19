import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  // pull minimal fields and compute simple stats
  const { data, error } = await supabaseAdmin
    .from("vin_check")
    .select("vin, source, created_at");

  if (error) {
    return res.status(200).json({ ok: false, error: error.message });
  }

  const total = data?.length || 0;
  const uniqueVins = new Set((data || []).map(r => (r.vin || "").toUpperCase())).size;

  // basic breakdown by source
  const bySource: Record<string, number> = {};
  for (const row of data || []) {
    const key = row.source || "unknown";
    bySource[key] = (bySource[key] || 0) + 1;
  }

  return res.status(200).json({
    ok: true,
    total_checks: total,
    unique_vins: uniqueVins,
    by_source: bySource,
    first_at: data?.reduce((a, b) => (!a || (b.created_at && b.created_at < a) ? b.created_at : a), null as any),
    last_at: data?.reduce((a, b) => (!a || (b.created_at && b.created_at > a) ? b.created_at : a), null as any),
  });
}

