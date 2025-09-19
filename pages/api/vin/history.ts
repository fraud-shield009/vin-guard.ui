import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

function cleanVin(v?: string) {
  return (v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const vin = cleanVin(req.query.vin as string);
  const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 25));

  const { data, error } = await supabaseAdmin
    .from("vin_check")
    .select("id, vin, source, created_at, result_json")
    .eq("vin", vin)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return res.status(200).json({ ok: false, error: error.message });
  }

  return res.status(200).json({ ok: true, count: data?.length || 0, rows: data || [] });
}

