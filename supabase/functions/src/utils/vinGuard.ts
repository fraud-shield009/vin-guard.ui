// src/utils/vinGuard.ts
type VinGuardResult<T = unknown> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

const PARTNER_KEY = process.env.NEXT_PUBLIC_PARTNER_KEY!;
if (!PARTNER_KEY) {
  // eslint-disable-next-line no-console
  console.warn("NEXT_PUBLIC_PARTNER_KEY is not set");
}

async function postJSON<T>(
  url: string,
  body: unknown
): Promise<VinGuardResult<T>> {
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-partner-key": PARTNER_KEY,
      },
      body: JSON.stringify(body),
    });

    const json = await r.json().catch(() => ({}));
    if (!r.ok || json?.ok === false) {
      return { ok: false, error: json?.error || `HTTP ${r.status}` };
    }
    return { ok: true, data: (json?.data ?? json) as T };
  } catch (err: any) {
    return { ok: false, error: err?.message ?? "network_error" };
  }
}

export const vinGuard = {
  check(vin: string) {
    return postJSON<any>("/api/vin-guard/check", { vin });
  },
  history(vin: string) {
    return postJSON<any>("/api/vin-guard/history", { vin });
  },
  stats(vin: string) {
    return postJSON<any>("/api/vin-guard/stats", { vin });
  },
};

