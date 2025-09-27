// lib/vinClient.ts
export type VinResult = {
    vin: string;
    vehicleType: string;
    make?: string | null;
    model?: string | null;
    year?: number | null;
    trim?: string | null;
    series?: string | null;
    bodyClass?: string | null;
    fuelType?: string | null;
    doors?: number | string | null;
    plantCity?: string | null;
    plantCountry?: string | null;
    gvwr?: string | null;
    manufacturer?: string | null;
    source?: string | null;
    raw?: any;
  };
  
  export async function checkVinBrowser(vin: string, vehicleType: string): Promise<VinResult> {
    const res = await fetch("/api/vin/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ vin, vehicleType }),
    });
    if (!res.ok) throw new Error((await res.json()).error ?? "VIN check failed");
    return res.json();
  }
  