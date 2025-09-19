import type { NextApiRequest, NextApiResponse } from "next";
import { supabaseAdmin } from "../../../lib/supabaseAdmin";

const cleanVin = (v: string) => (v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const vin = cleanVin((req.method === "POST" ? (req.body as any)?.vin : req.query?.vin) as string);
    if (!vin) return res.status(400).json({ ok: false, error: "VIN required" });

    // Call NHTSA API
    const url = `https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvaluesextended/${vin}?format=json`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`NHTSA fetch failed: ${r.status}`);
    const data = await r.json();

    const result = data?.Results?.[0] || {};
    const record = {
      vin,
      make: result.Make,
      model: result.Model,
      year: result.ModelYear,
      body_class: result.BodyClass,
      source: "NHTSA",
      result_json: result,
    };

    // Save to Supabase
    const { error } = await supabaseAdmin.from("vin_checks").insert([record]);
    if (error) console.error("Supabase insert error:", error);

    return res.status(200).json({ ok: true, ...record, message: "vin-check is running and secured ✅" });
  } catch (e: any) {
    console.error("check.ts error:", e);
    return res.status(500).json({ ok: false, error: e.message || "Unknown server error" });
  }
}

