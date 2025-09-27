// pages/vin/history.tsx
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

type Row = {
  id: string;
  vin: string;
  vehicle_type: string | null;
  make: string | null;
  model: string | null;
  year: number | null;
  source: string | null;
  checked_at: string;
};

export default function VinHistoryPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("vin_history")
        .select("id, vin, vehicle_type, make, model, year, source, checked_at")
        .order("checked_at", { ascending: false })
        .limit(100);
      if (error) console.error(error);
      setRows(data ?? []);
      setLoading(false);
    })();
  }, []);

  if (loading) return <div className="p-6">Loading history…</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">VIN History</h1>
      <div className="overflow-x-auto rounded-2xl shadow">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-white/5">
              <th className="p-3 text-left">Checked</th>
              <th className="p-3 text-left">VIN</th>
              <th className="p-3 text-left">Type</th>
              <th className="p-3 text-left">Year</th>
              <th className="p-3 text-left">Make</th>
              <th className="p-3 text-left">Model</th>
              <th className="p-3 text-left">Source</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} className="border-t border-white/10">
                <td className="p-3">{new Date(r.checked_at).toLocaleString()}</td>
                <td className="p-3 font-mono">{r.vin}</td>
                <td className="p-3">{r.vehicle_type ?? "—"}</td>
                <td className="p-3">{r.year ?? "—"}</td>
                <td className="p-3">{r.make ?? "—"}</td>
                <td className="p-3">{r.model ?? "—"}</td>
                <td className="p-3">{r.source ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
