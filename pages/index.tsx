import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";

type VehicleType =
  | "Car"
  | "Truck"
  | "Motorcycle"
  | "Boat"
  | "Yacht"
  | "ATV"
  | "Snowmobile";
type Tab = "check" | "history" | "stats";

export default function IndexPage() {
  const [vehicleType, setVehicleType] = useState<VehicleType>("Car");
  const [vin, setVin] = useState(""); // start EMPTY

  // results per tab
  const [resCheck, setResCheck] = useState<any>(null);
  const [resHistory, setResHistory] = useState<any>(null);
  const [resStats, setResStats] = useState<any>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [themeLabel, setThemeLabel] = useState<"Light" | "Dark">("Light");
  const [activeTab, setActiveTab] = useState<Tab>("check");

  // ----- theme -----
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const isDark =
      saved === "dark" ||
      window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
    document.documentElement.classList.toggle("dark", !!isDark);
    document.documentElement.classList.toggle("light", !isDark);
    setThemeLabel(isDark ? "Light" : "Dark");
  }, []);

  function toggleTheme() {
    const d = document.documentElement;
    const toDark = !d.classList.contains("dark");
    d.classList.toggle("dark", toDark);
    d.classList.toggle("light", !toDark);
    localStorage.setItem("theme", toDark ? "dark" : "light");
    setThemeLabel(toDark ? "Light" : "Dark");
  }

  // ----- fetch helper -----
  async function fetchJSON(path: string) {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(path, { method: "GET" });
      const ct = r.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        const text = await r.text();
        throw new Error(text || "Non-JSON response from API");
      }
      const j = await r.json();
      if (!r.ok || j?.ok === false)
        throw new Error(j?.error || j?.message || `Request failed (${r.status})`);
      return j;
    } catch (e: any) {
      setError(e?.message || "Unknown error");
      return null;
    } finally {
      setLoading(false);
    }
  }

  const cleanVin = () => (vin || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  async function onCheck() {
    const v = cleanVin();
    if (!v) {
      setResCheck(null);
      return;
    }
    const j = await fetchJSON(
      `/api/vin/check?vin=${encodeURIComponent(v)}&type=${vehicleType}`
    );
    if (j) setResCheck(j);
  }

  async function onHistory() {
    const v = cleanVin();
    if (!v) {
      setResHistory(null);
      return;
    }
    const j = await fetchJSON(`/api/vin/history?vin=${encodeURIComponent(v)}`);
    if (j) setResHistory(j);
  }

  async function onStatsAll() {
    const j = await fetchJSON(`/api/vin/stats`);
    if (j) setResStats(j);
  }

  const vehicleTabs: VehicleType[] = [
    "Car",
    "Truck",
    "Motorcycle",
    "Boat",
    "Yacht",
    "ATV",
    "Snowmobile",
  ];

  // ---------- UI helpers ----------
  function Field({
    label,
    value,
  }: {
    label: string;
    value?: string | number | null;
  }) {
    if (value === undefined || value === null || value === "") return null;
    return (
      <div className="kv">
        <div className="k">{label}</div>
        <div className="v">{String(value)}</div>
      </div>
    );
  }

  function formatDate(s?: string) {
    if (!s) return "";
    try {
      return new Date(s).toLocaleString();
    } catch {
      return s;
    }
  }

  // Keep your earlier check summary helpers if you want; we’ll now use val/specFields:

  // Pull a value from top-level OR result_json using common aliases
  function val(r: any, ...keys: string[]) {
    const j = r?.result_json || {};
    for (const k of keys) {
      const up = typeof k === "string" ? k.toUpperCase() : k;
      const v = r?.[k] ?? j?.[k] ?? j?.[up];
      if (v !== undefined && v !== null && String(v).trim() !== "") return v;
    }
    return "";
  }

  // Compact spec list for the Check VIN card (~15 items, hide empties)
  function specFields(r: any) {
    return [
      ["VIN", val(r, "vin", "VIN")],
      ["Year", val(r, "year", "ModelYear", "Model_Year")],
      ["Make", val(r, "make", "Make")],
      ["Model", val(r, "model", "Model")],
      ["Trim", val(r, "trim", "Trim")],
      ["Series", val(r, "series", "Series")],
      ["Body class", val(r, "body_class", "BodyClass")],
      ["Doors", val(r, "Doors")],
      ["Drive type", val(r, "DriveType", "DriveTypePrimary", "DriveTypeSecondary")],
      ["Transmission", val(r, "TransmissionStyle", "TransmissionSpeeds")],
      ["Fuel type", val(r, "FuelTypePrimary", "FuelTypeSecondary", "FuelType")],
      ["Engine", (() => {
        const dispL = val(r, "DisplacementL", "EngineDisplacementL");
        const cyl = val(r, "EngineCylinders");
        const conf = val(r, "EngineConfiguration");
        if (dispL || cyl || conf) {
          return `${dispL ? `${dispL}L` : ""}${dispL && cyl ? " • " : ""}${cyl ? `${cyl} cyl` : ""}${
            (dispL || cyl) && conf ? " • " : ""
          }${conf || ""}`;
        }
        return "";
      })()],
      ["GVWR", val(r, "GVWR")],
      ["Plant country", val(r, "PlantCountry")],
      ["Plant city", val(r, "PlantCity")],
      ["Manufacturer", val(r, "Manufacturer", "ManufacturerName", "Make")],
      // Odometer is rarely in NHTSA; include aliases if provided by other sources:
      ["Odometer", val(r, "Odometer", "OdometerReading", "OdometerValue")],
      ["Source", val(r, "source") || "NHTSA"],
    ].filter(([_, v]) => v && String(v).trim() !== "");
  }

  // choose which result to show
  const activeResult =
    activeTab === "check"
      ? resCheck
      : activeTab === "history"
      ? resHistory
      : resStats;

  return (
    <>
      <Head>
        <title>VIN Fraud Shield</title>
      </Head>

      <nav className="topnav">
        <Link href="/">
          <img
            src="/fraudshield-logo.png"
            alt="Fraud Shield Logo"
            className="navLogo"
          />
        </Link>
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/users">Users</Link>
        <button
          className="themeToggle"
          onClick={toggleTheme}
          aria-label="Toggle light/dark"
        >
          {themeLabel}
        </button>
      </nav>

      <main className="page">
        <section className="shell">
          <header className="cardHeader">
            <img
              src="/fraudshield-logo.png"
              alt="Fraud Shield Logo"
              className="logo"
            />
            <div>
              <h1 className="title">VIN Fraud Shield</h1>
              <p className="subtitle">
                Protecting vehicle buyers from fraud and hidden risks
              </p>
            </div>
          </header>

          {/* vehicle type tabs */}
          <div className="tabs">
            {vehicleTabs.map((t) => (
              <button
                key={t}
                className={`tab ${vehicleType === t ? "active" : ""}`}
                onClick={() => {
                  setVehicleType(t);
                  setVin(""); // clear entry ONLY when switching vehicle type
                  setResCheck(null);
                  setResHistory(null);
                  setResStats(null);
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {/* VIN input + action buttons */}
          <label className="label">VIN for {vehicleType.toLowerCase()}</label>
          <div className="vinInputRow">
            <input
              value={vin}
              onChange={(e) => setVin(e.target.value)}
              className="vinInput"
              placeholder="e.g., 1HGCM82633A804352"
              spellCheck={false}
            />

            <button
              type="button"
              className={activeTab === "check" ? "primary" : "secondary"}
              onClick={() => {
                setActiveTab("check");
                setResCheck(null);
                setResHistory(null);
                setResStats(null);
                onCheck().then(() => setVin("")); // clear after search begins/finishes
              }}
              disabled={loading}
            >
              {loading && activeTab === "check" ? "Checking…" : "Check VIN"}
            </button>

            <button
              type="button"
              className={activeTab === "history" ? "primary" : "secondary"}
              onClick={() => {
                setActiveTab("history");
                setResHistory(null);
                onHistory().then(() => setVin("")); // clear after search
              }}
              disabled={loading}
            >
              VIN History
            </button>

            <button
              type="button"
              className={activeTab === "stats" ? "primary" : "secondary"}
              onClick={() => {
                setActiveTab("stats");
                setResStats(null);
                onStatsAll().then(() => setVin("")); // clear for consistency
              }}
              disabled={loading}
            >
              Vehicle Stats (all)
            </button>
          </div>

          {/* results */}
          <div className="result">
            {error && (
              <div className="card card-error">
                <h3>Something went wrong</h3>
                <p className="muted">{error}</p>
              </div>
            )}

            {/* UPDATED: compact professional card for Check VIN */}
            {!error && activeTab === "check" && resCheck && (() => {
              const list = specFields(resCheck);
              const title = [
                val(resCheck, "year", "ModelYear", "Model_Year"),
                val(resCheck, "make", "Make"),
                val(resCheck, "model", "Model"),
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <div className="card">
                  <div className="headerRow">
                    <h3 className="cardTitle">{title || "Vehicle details"}</h3>
                  </div>

                  <div className="grid2">
                    {list.map(([k, v]) => (
                      <Field key={k} label={k} value={String(v)} />
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* History & Stats remain unchanged */}
            {!error && activeTab === "history" && resHistory && (
              <div className="card">
                <div className="headerRow">
                  <h3 className="cardTitle">Previous checks</h3>
                </div>
                {Array.isArray(resHistory?.rows) &&
                resHistory.rows.length > 0 ? (
                  <div className="tableWrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>When</th>
                          <th>VIN</th>
                          <th>Summary</th>
                          <th>Source</th>
                        </tr>
                      </thead>
                      <tbody>
                        {resHistory.rows.map((r: any, i: number) => (
                          <tr key={i}>
                            <td>{formatDate(r?.created_at)}</td>
                            <td>
                              <code className="pill">{r?.vin}</code>
                            </td>
                            <td>
                              {(() => {
                                const j = r?.result_json || {};
                                const make = j?.Make ?? "";
                                const model = j?.Model ?? "";
                                const year = j?.ModelYear ?? j?.Model_Year ?? "";
                                return [year, make, model].filter(Boolean).join(" ") || "—";
                              })()}
                            </td>
                            <td>{r?.source || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="muted">No history found for this VIN yet.</p>
                )}
              </div>
            )}

            {!error && activeTab === "stats" && resStats && (
              <div className="card">
                <div className="headerRow">
                  <h3 className="cardTitle">System stats</h3>
                </div>

                <div className="statsGrid">
                  <div className="stat">
                    <div className="statValue">
                      {resStats?.total_checks ?? 0}
                    </div>
                    <div className="statLabel">Total checks</div>
                  </div>
                  <div className="stat">
                    <div className="statValue">
                      {resStats?.unique_vins ?? 0}
                    </div>
                    <div className="statLabel">Unique VINs</div>
                  </div>
                  <div className="stat">
                    <div className="statValue">
                      {Object.keys(resStats?.by_source || {}).length}
                    </div>
                    <div className="statLabel">Data sources</div>
                  </div>
                </div>

                <div className="grid2">
                  <Field label="First seen" value={formatDate(resStats?.first_at)} />
                  <Field label="Last seen" value={formatDate(resStats?.last_at)} />
                </div>

                {resStats?.by_source && (
                  <div className="sources">
                    {Object.entries(resStats.by_source).map(([k, v]: any) => (
                      <span className="chip" key={k}>
                        {k}: {v}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* styles */}
      <style jsx>{`
        .topnav { display:flex; align-items:center; gap:16px; }
        .navLogo { height:36px; width:auto; margin-right:12px; }
        .cardHeader { display:flex; align-items:center; gap:16px; }
        .logo { height:60px; width:auto; }

        .card {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 14px;
          padding: 14px;
        }
        .card-error {
          border-color: rgba(255,80,80,0.5);
          background: rgba(255,80,80,0.08);
        }
        .headerRow { display:flex; align-items:center; gap:10px; justify-content:space-between; margin-bottom:10px; }
        .cardTitle { margin:0; }
        .muted { opacity:0.8; }

        .grid2 { display:grid; grid-template-columns:1fr; gap:6px; }
        @media (min-width:760px) { .grid2 { grid-template-columns:1fr 1fr; } }

        .kv { display:grid; grid-template-columns:140px 1fr; gap:8px; align-items:center; }
        .k { opacity:0.7; }
        .v { font-weight:500; }

        .pill {
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.18);
          border-radius: 999px;
          padding: 4px 8px;
        }

        .tableWrap { overflow-x:auto; }
        .table { width:100%; border-collapse:collapse; }
        .table th, .table td {
          text-align:left; padding:8px 10px; border-bottom:1px solid rgba(255,255,255,0.08);
        }
        .table thead th { opacity:0.8; font-weight:600; }

        .statsGrid { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:10px; margin-bottom:10px; }
        .stat {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          padding: 10px; border-radius: 12px; text-align:center;
        }
        .statValue { font-size:20px; font-weight:700; }
        .statLabel { opacity:0.8; }

        .sources { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; }
        .chip {
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.16);
          padding: 6px 10px; border-radius: 999px; font-size:14px;
        }
      `}</style>
    </>
  );
}

