import { useState } from "react";

export default function Home() {
  const [vin, setVin] = useState("");
  const [out, setOut] = useState<any>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setOut(null); setLoading(true);
    try {
      const r = await fetch("/api/vin-guard/check", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Partner-Key": (process.env.NEXT_PUBLIC_VIN_GUARD_PUBLIC_KEY || "") },
        body: JSON.stringify({ vin: vin.trim() }),
      });
      const j = await r.json();
      if (!r.ok || j.ok === false) throw new Error(j.error || `HTTP ${r.status}`);
      setOut(j);
    } catch (e:any) { setErr(e.message || "Failed"); }
    finally { setLoading(false); }
  }

  return (
    <main style={{ maxWidth: 740, margin: "0 auto", padding: 24 }}>
      <h1>VIN Guard</h1>
      <form onSubmit={onSubmit} style={{ display: "flex", gap: 12 }}>
        <input value={vin} onChange={e=>setVin(e.target.value.toUpperCase())} placeholder="Enter VIN" maxLength={17} style={{ flex: 1, padding: 12, borderRadius: 8, border: "1px solid #ddd" }}/>
        <button disabled={loading || vin.trim().length < 5} style={{ padding: "12px 16px", borderRadius: 8, background: "#111", color: "#fff", border: "none" }}>
          {loading ? "Checking…" : "Check VIN"}
        </button>
      </form>
      {err && <p style={{ color: "#b30000" }}>{err}</p>}
      {out?.data && (
        <div style={{ marginTop: 16, border: "1px solid #eee", borderRadius: 12, padding: 16 }}>
          <div><b>VIN:</b> {out.data.vin}</div>
          <div><b>Brand:</b> {out.data.brand ?? "—"}</div>
          <div><b>Odometer:</b> {out.data.odometer ?? "—"}</div>
          <div><b>Checked:</b> {new Date(out.data.checkedAt).toLocaleString()}</div>
        </div>
      )}
    </main>
  );
}
