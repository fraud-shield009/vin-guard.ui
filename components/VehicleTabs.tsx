import { useState } from "react";

const TABS = ["Car", "Truck", "Motorcycle", "Boat", "Yacht", "ATV", "Snowmobile"] as const;

export default function VehicleTabs() {
  const [active, setActive] = useState<typeof TABS[number]>("Car");

  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map((t) => {
        const on = t === active;
        return (
          <button
            key={t}
            onClick={() => setActive(t)}
            className={[
              "px-3 py-1.5 rounded-lg text-sm transition",
              "border",
              on
                ? "bg-indigo-600 text-white border-indigo-500 shadow"
                : "bg-slate-800/60 text-slate-200 border-white/10 hover:bg-slate-700/60"
            ].join(" ")}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}
