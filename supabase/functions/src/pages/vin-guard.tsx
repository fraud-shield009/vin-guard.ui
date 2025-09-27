// src/pages/vin-guard.tsx
import { useState } from "react";
import { useVinGuard } from "@/hooks/useVinGuard";

export default function VinGuardPage() {
  const [vin, setVin] = useState("");
  const { check, history, stats, checkRes, histRes, statsRes } = useVinGuard();

  return (
    <main style={{ maxWidth: 900, margin: "2rem auto", padding: "1rem" }}>
      <h1 style={{ fontSize: 28, marginBottom: 12 }}>VIN Guard — Tester</h1>

      <label style={{ display: "block", marginBottom: 8 }}>
        VIN
        <input
          value={vin}
          onChange={(e) => setVin(e.target.value.trim().toUpperCase())}
          placeholder="Enter 17-char VIN"
          style={{
            width: "100%", padding: "10px 12px", marginTop: 6,
            border: "1px solid #ccc", borderRadius: 8,
          }}
        />
      </label>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={() => check(vin)}  style={btn}>Check VIN</button>
        <button onClick={() => history(vin)} style={btn}>VIN History</button>
        <button onClick={() => stats(vin)}  style={btn}>Vehicle Stats</button>
      </div>

      <Section title="Check Result"   loading={checkRes.loading} error={checkRes.error} data={checkRes.data} />
      <Section title="History Result" loading={histRes.loading}  error={histRes.error}  data={histRes.data} />
      <Section title="Stats Result"   loading={statsRes.loading} error={statsRes.error} data={statsRes.data} />
    </main>
  );
}

const btn: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 8,
  border: "1px solid #aaa",
  background: "#f5f5f5",
  cursor: "pointer",
};

function Section({
  title, loading, error, data,
}: { title: string; loading: boolean; error?: string; data?: any }) {
  return (
    <div style={{ marginTop: 12, padding: 12, border: "1px solid #eee", borderRadius: 10 }}>
      <h2 style={{ margin: 0, fontSize: 20 }}>{title}</h2>
      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "crimson" }}>Error: {error}</p>}
      {!loading && !error && data && (
        <pre style={{ whiteSpace: "pre-wrap" }}>{JSON.stringify(data, null, 2)}</pre>
      )}
    </div>
  );
}

