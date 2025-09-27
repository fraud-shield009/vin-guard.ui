// hooks/useVinTabs.ts
import { useMemo, useState } from "react";

export type Tab = "check" | "history" | "stats";

export function useVinTabs() {
  const [vin, setVin] = useState("");
  const vinClean = useMemo(() => vin.replace(/\s+/g, "").toUpperCase(), [vin]);

  const [active, setActive] = useState<Tab>("check");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [checkData, setCheckData] = useState<any>(null);
  const [historyData, setHistoryData] = useState<any>(null);
  const [statsData, setStatsData] = useState<any>(null);

  async function fetchTab(tab: Tab) {
    if (!vinClean) { setError("Enter a VIN"); return; }
    setLoading(true); setError(null);
    try {
      const url = `/api/vin/${tab}?vin=${vinClean}`;
      const r = await fetch(url);
      const json = await r.json();
      if (!r.ok) throw new Error(json?.error || "Request failed");

      if (tab === "check")   setCheckData(json);
      if (tab === "history") setHistoryData(json);
      if (tab === "stats")   setStatsData(json);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return {
    vin, setVin, active, setActive, loading, error,
    checkData, historyData, statsData, fetchTab,
  };
}
