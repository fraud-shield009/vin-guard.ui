// pages/vin/history.tsx
import { useEffect, useState } from "react";

type Row = {
  vin: string;
  created_at: string;
  details: {
    vehicle_type?: string | null;
    source?: string | null;
    make?: string | null;
    model?: string | null;
    year?: string | number | null;
  } | null;
};

export default function VinHistoryPage() {
  const [rows, setRows]   = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const url = `${
      process.env.NEXT_PUBLIC_SUPABASE_URL
    }/rest/v1/vin_history?select=vin,created_at,details&order=created_at.desc&limit=100`;

    fetch(url, {
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
        Accept: "application/json",
      },
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then((data: Row[]) => setRows(data))
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen px-4 py-10 text-white">
      <div className="mx-auto max-w-6xl rounded-2xl bg-sky-900/40 p-6 shadow-lg ring-1 ring-white/10">
        <div className="mb-4 flex items-baseline justify-between">
          <h1 className="text-2xl font-bold">VIN History</h1>
          <span className="text-sm opacity-70">
            {loading ? "Loading…" : `${rows.length} records`}
          </span>
        </div>

        {err && (
          <div className="mb-4 rounded-lg bg-red-500/20 p-3 text-red-200">
            {err}
          </div>
        )}

        <div className="overflow-auto rounded-xl bg-sky-950/40">
          <table className="min-w-full table-fixed border-collapse">
            <thead className="bg-white/10 text-left text-sm uppercase tracking-wide">
              <tr>
                <th className="p-3">When</th>
                <th className="p-3">VIN</th>
                <th className="p-3">Vehicle</th>
                <th className="p-3">Source</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {rows.map((r, i) => {
                const d = r.details || {};
                return (
                  <tr key={`${r.vin}-${r.created_at}-${i}`} className="odd:bg-white/5">
                    <td className="p-3 whitespace-nowrap">
                      {new Date(r.created_at).toLocaleString()}
                    </td>
                    <td className="p-3 font-mono">{r.vin}</td>
                    <td className="p-3">
                      <span className="inline-flex gap-2">
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
                          {d.vehicle_type ?? "—"}
                        </span>
                        <span className="opacity-70">
                          {[d.make, d.model, d.year].filter(Boolean).join(" ")}
                        </span>
                      </span>
                    </td>
                    <td className="p-3">{d.source ?? "—"}</td>
                  </tr>
                );
              })}
              {!loading && rows.length === 0 && (
                <tr>
                  <td className="p-6 text-center opacity-70" colSpan={4}>
                    No history yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <style jsx>{`
          table { width: 100%; }
          th, td { border-bottom: 1px solid rgba(255,255,255,0.06); }
        `}</style>
      </div>
    </div>
  );
}
