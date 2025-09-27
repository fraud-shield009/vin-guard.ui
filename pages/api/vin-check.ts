// pages/api/vin/check.ts
import type { NextApiRequest, NextApiResponse } from "next";

const EDGE_URL = process.env.VIN_EDGE_URL!;         // e.g. https://xxxx.functions.supabase.co/vin-check
const PARTNER_KEY = process.env.PARTNER_API_KEY!;   // keep server-side only

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { vin, vehicleType } = req.body as { vin: string; vehicleType: string };
    if (!vin) return res.status(400).json({ error: "VIN required" });

    const r = await fetch(EDGE_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-partner-key": PARTNER_KEY,
      },
      body: JSON.stringify({ vin, vehicleType }),
    });

    const payload = await r.json();

    // normalize a few common fields expected by your UI
    const result = {
      vin: payload.vin ?? vin,
      vehicleType,
      make: payload.make ?? payload.Make ?? null,
      model: payload.model ?? payload.Model ?? null,
      year: Number(payload.year ?? payload.ModelYear ?? payload.Year ?? null) || null,
      trim: payload.trim ?? payload.Trim ?? null,
      series: payload.series ?? payload.Series ?? null,
      bodyClass: payload.body_class ?? payload.BodyClass ?? null,
      fuelType: payload.fuel_type ?? payload.FuelTypePrimary ?? null,
      doors: payload.doors ?? payload.Doors ?? null,
      plantCity: payload.plant_city ?? payload.PlantCity ?? null,
      plantCountry: payload.plant_country ?? payload.PlantCountry ?? null,
      gvwr: payload.gvwr ?? payload.GVWR ?? null,
      manufacturer: payload.manufacturer ?? payload.Manufacturer ?? null,
      source: payload.source ?? "NHTSA",
      raw: payload, // keep everything
    };

    return res.status(r.ok ? 200 : 400).json(result);
  } catch (e: any) {
    return res.status(500).json({ error: e?.message ?? "Unknown error" });
  }
}
