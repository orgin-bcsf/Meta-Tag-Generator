import { useEffect, useState } from "react";

const BASE_URL = import.meta.env.BASE_URL.replace(/\/$/, "");

export interface AppConfig {
  launchOffer: { active: boolean; endsAt: string; percentOff: number };
  creditPack: { credits: number; amount: number };
}

// Fetches public app config (launch offer + credit pack) once. Returns null
// until loaded so callers can gracefully skip promo UI while it's unknown.
export function useAppConfig(): AppConfig | null {
  const [config, setConfig] = useState<AppConfig | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${BASE_URL}/api/config`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data) setConfig(data as AppConfig);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return config;
}
