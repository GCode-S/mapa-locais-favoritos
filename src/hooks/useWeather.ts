import { useEffect, useState } from "react";
import type { CurrentWeather } from "../services/weather";
import { fetchCurrentWeather } from "../services/weather";

export default function useWeather(lat: number, lon: number) {
  const [data, setData] = useState<CurrentWeather | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    fetchCurrentWeather(lat, lon)
      .then((d) => {
        if (!mounted) return;
        setData(d);
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(String(err?.message ?? err));
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [lat, lon]);

  return { data, loading, error } as const;
}
