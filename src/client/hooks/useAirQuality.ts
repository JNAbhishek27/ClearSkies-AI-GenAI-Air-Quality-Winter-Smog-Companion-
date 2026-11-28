import { useCallback, useEffect, useRef, useState } from 'react';
import { buildSampleReading } from '../../shared/aqi.ts';
import { CURATED_CITIES, findCityById } from '../../shared/cities.ts';
import type { AirQualityReading } from '../../shared/types.ts';

export interface SelectedLocation {
  cityId?: string;
  lat?: number;
  lon?: number;
  cityName?: string;
  country?: string;
}

interface UseAirQualityResult {
  reading: AirQualityReading;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useAirQuality(
  location: SelectedLocation,
  preferDemoMode: boolean
): UseAirQualityResult {
  const initialCity = (location.cityId ? findCityById(location.cityId) : undefined) ?? CURATED_CITIES[0];

  const [reading, setReading] = useState<AirQualityReading>(() =>
    buildSampleReading(
      initialCity,
      'demo',
      preferDemoMode
        ? 'Demo Mode enabled in Settings.'
        : 'Loading latest air quality measurements...'
    )
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const clientCacheRef = useRef<Map<string, { reading: AirQualityReading; ts: number }>>(new Map());

  const refresh = useCallback(() => {
    clientCacheRef.current.clear();
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const key = JSON.stringify({ location, preferDemoMode });

    const cached = clientCacheRef.current.get(key);
    if (cached && Date.now() - cached.ts < 5 * 60 * 1000 && reloadNonce === 0) {
      setReading(cached.reading);
      setLoading(false);
      setError(null);
      return;
    }

    async function fetchReading(): Promise<void> {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        if (location.cityId) {
          params.set('cityId', location.cityId);
        } else if (typeof location.lat === 'number' && typeof location.lon === 'number') {
          params.set('lat', String(location.lat));
          params.set('lon', String(location.lon));
          if (location.cityName) params.set('cityName', location.cityName);
          if (location.country) params.set('country', location.country);
        } else {
          params.set('cityId', CURATED_CITIES[0].id);
        }

        if (preferDemoMode) {
          params.set('mode', 'demo');
        }

        const res = await fetch(`/api/air-quality?${params.toString()}`, {
          signal: controller.signal,
        });

        const data = (await res.json()) as AirQualityReading & { error?: string };
        if (!res.ok) {
          throw new Error(data.error || 'Failed to fetch air quality data.');
        }

        clientCacheRef.current.set(key, { reading: data, ts: Date.now() });
        setReading(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const msg = err instanceof Error ? err.message : 'Unable to reach air quality service.';
        setError(msg);

        if (location.cityId) {
          const fallbackCity = findCityById(location.cityId) ?? CURATED_CITIES[0];
          setReading(
            buildSampleReading(
              fallbackCity,
              'demo',
              'Network request failed. Displaying clearly labeled sample data.'
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchReading();

    return () => {
      controller.abort();
    };
  }, [location, preferDemoMode, reloadNonce]);

  return { reading, loading, error, refresh };
}
