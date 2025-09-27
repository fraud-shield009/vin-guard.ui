// src/hooks/useVinGuard.ts
import { useCallback, useMemo, useState } from "react";
import { vinGuard } from "@/utils/vinGuard";

type Loadable<T> = {
  loading: boolean;
  data?: T;
  error?: string;
};

export function useVinGuard() {
  const [checkRes, setCheck] = useState<Loadable<any>>({ loading: false });
  const [histRes, setHist]   = useState<Loadable<any>>({ loading: false });
  const [statsRes, setStats] = useState<Loadable<any>>({ loading: false });

  const check = useCallback(async (vin: string) => {
    setCheck({ loading: true });
    const r = await vinGuard.check(vin);
    setCheck(r.ok ? { loading: false, data: r.data } : { loading: false, error: r.error });
    return r;
  }, []);

  const history = useCallback(async (vin: string) => {
    setHist({ loading: true });
    const r = await vinGuard.history(vin);
    setHist(r.ok ? { loading: false, data: r.data } : { loading: false, error: r.error });
    return r;
  }, []);

  const stats = useCallback(async (vin: string) => {
    setStats({ loading: true });
    const r = await vinGuard.stats(vin);
    setStats(r.ok ? { loading: false, data: r.data } : { loading: false, error: r.error });
    return r;
  }, []);

  return useMemo(
    () => ({ check, history, stats, checkRes, histRes, statsRes }),
    [check, history, stats, checkRes, histRes, statsRes]
  );
}

