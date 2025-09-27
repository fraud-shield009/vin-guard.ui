// pages/stats/index.tsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

type Stats = {
  total_checks: number;
  unique_vins: number;
  first_seen: string | null;
  last_seen: string | null;
  sources: Record<string, number>;
};

export default function StatsPage() {
  const [items, setItems] = useState<
    Array<{ vin: string; source: string | null; checked_at: string }>
  >([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("vin_history")
      .select("vin, source, checked_at");

    if (error) {
      console.error("Error loading stats:", error);
    } else {
      setItems(data ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const total = items.length;
    const unique = new Set(items.map((x) => x.vin)).size;

    const first = total
      ? new Date(
          Math.min(...items.map((x) => new Date(x.checked_at).getTime()))
        )
      : null;

    const last = total
      ? new Date(
          Math.max(...items.map((x) => new Date(x.checked_at).getTime()))
        )
      : null;

    const bySource: Record<string, number> = {};
    items.forEach((x) => {
      const k = x.source ?? "unknown";
      bySource[k] = (bySource[k] ?? 0) + 1;
    });

    return { total, unique, first, last, bySource };
  }, [items]);

  if (loading) return <div className="p-6">Loading stats…</div>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Vehicle Stats (all)</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Total checks" value={stats.total} />
        <Card title="Unique VINs" value={stats.unique} />
        <Card title="Data sources" value={Object.keys(stats.bySource).length} />
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card
          title="First seen"
          value={stats.first ? stats.first.toLocaleString() : "—"}
        />
        <Card
          title="Last seen"
          value={stats.last ? stats.last.toLocaleString() : "—"}
        />
      </div>

      <div className="mt-6">
        <h2 className="text-lg font-medium mb-2">By Source</h2>
        <ul className="space-y-2">
          {Object.entries(stats.bySource).map(([k, v]) => (
            <li
              key={k}
              className="flex justify-between rounded-xl px-4 py-2 bg-white/5"
            >
              <span>{k}</span>
              <span>{v}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Card({ title, value }: { title: string; value: any }) {
  return (
    <div className="rounded-2xl bg-white/5 p-4 shadow">
      <div className="text-sm opacity-80">{title}</div>
      <div className="text-2xl font-semibold mt-1">{String(value)}</div>
    </div>
  );
}
