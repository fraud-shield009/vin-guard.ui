import { useState } from "react";

export default function VinForm() {
  const [vin, setVin] = useState("");

  return (
    <div className="space-y-4">
      <input
        value={vin}
        onChange={(e) => setVin(e.target.value)}
        placeholder="e.g., 1HGCM82633A004352"
        className="w-full rounded-xl border border-white/10 bg-slate-900/50 px-4 py-3 text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
      />

      <div className="flex flex-wrap gap-3">
        <button
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-500"
          onClick={() => console.log('Check VIN', vin)}
        >
          Check VIN
        </button>

        <button
          className="rounded-xl border border-white/10 bg-slate-800/60 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700/60"
          onClick={() => console.log('VIN History', vin)}
        >
          VIN History
        </button>

        <button
          className="rounded-xl border border-white/10 bg-slate-800/60 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700/60"
          onClick={() => console.log('Vehicle Stats (all)', vin)}
        >
          Vehicle Stats (all)
        </button>
      </div>
    </div>
  );
}
