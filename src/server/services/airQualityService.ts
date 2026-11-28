import { z } from 'zod';
import {
  buildSampleReading,
  calculateTrendDirection,
  classifyUsAqi,
  estimateIndiaNaqi,
  getHealthAndActivityGuidance,
  getIndiaNaqiCategoryLabel,
  SEVERITY_META,
} from '../../shared/aqi.ts';
import { CURATED_CITIES, findCityById, findNearestCity } from '../../shared/cities.ts';
import type { AirQualityReading, AirQualityTrendPoint, CityOption } from '../../shared/types.ts';
import { TtlCache } from '../utils/cache.ts';

const airQualityCache = new TtlCache<AirQualityReading>(10 * 60 * 1000, 150);
const geocodeCache = new TtlCache<GeocodedCityResult[]>(30 * 60 * 1000, 150);

export interface GeocodedCityResult {
  id: string;
  name: string;
  country: string;
  regionLabel: string;
  latitude: number;
  longitude: number;
}

const OpenMeteoAirQualitySchema = z.object({
  current: z.object({
    time: z.string(),
    pm2_5: z.number().nullable().optional(),
    pm10: z.number().nullable().optional(),
    us_aqi: z.number().nullable().optional(),
  }),
  hourly: z.object({
    time: z.array(z.string()),
    pm2_5: z.array(z.number().nullable()),
    pm10: z.array(z.number().nullable()),
    us_aqi: z.array(z.number().nullable()),
  }),
});

const OpenMeteoGeocodeSchema = z.object({
  results: z
    .array(
      z.object({
        id: z.number().optional(),
        name: z.string(),
        country: z.string().optional(),
        admin1: z.string().optional(),
        latitude: z.number(),
        longitude: z.number(),
      })
    )
    .optional(),
});

export class AirQualityServiceError extends Error {
  readonly statusCode: number;
  constructor(message: string, statusCode = 503) {
    super(message);
    this.name = 'AirQualityServiceError';
    this.statusCode = statusCode;
  }
}

export interface GetAirQualityParams {
  cityId?: string;
  lat?: number;
  lon?: number;
  cityName?: string;
  country?: string;
  preferDemo?: boolean;
}

export function clearAirQualityCache(): void {
  airQualityCache.clear();
  geocodeCache.clear();
}

export async function getAirQualityForLocation(
  params: GetAirQualityParams
): Promise<AirQualityReading> {
  let targetCity: CityOption | undefined;
  let customLocation: { id: string; name: string; country: string; lat: number; lon: number } | undefined;

  if (params.cityId) {
    targetCity = findCityById(params.cityId);
    if (!targetCity) {
      throw new AirQualityServiceError('Requested city ID was not found.', 404);
    }
  } else if (typeof params.lat === 'number' && typeof params.lon === 'number') {
    if (params.cityName) {
      customLocation = {
        id: `custom-${params.lat.toFixed(2)}-${params.lon.toFixed(2)}`,
        name: params.cityName,
        country: params.country ?? 'Global',
        lat: params.lat,
        lon: params.lon,
      };
    } else {
      targetCity = findNearestCity(params.lat, params.lon);
    }
  } else {
    targetCity = CURATED_CITIES[0];
  }

  const resolvedLat = customLocation ? customLocation.lat : targetCity!.latitude;
  const resolvedLon = customLocation ? customLocation.lon : targetCity!.longitude;
  const resolvedName = customLocation ? customLocation.name : targetCity!.name;
  const resolvedCountry = customLocation ? customLocation.country : targetCity!.country;
  const resolvedId = customLocation ? customLocation.id : targetCity!.id;

  if (params.preferDemo) {
    if (targetCity) {
      return buildSampleReading(
        targetCity,
        'demo',
        'Demo Mode is active. Displaying clearly labeled sample winter smog readings rather than live telemetry.'
      );
    }
    throw new AirQualityServiceError(
      'Demo Mode only contains sample datasets for curated cities. Switch to Live API Mode or select a curated city.',
      400
    );
  }

  const cacheKey = `${resolvedLat.toFixed(3)},${resolvedLon.toFixed(3)}`;
  const cached = airQualityCache.get(cacheKey);
  if (cached) {
    return {
      ...cached,
      cityId: resolvedId,
      cityName: resolvedName,
      country: resolvedCountry,
    };
  }

  try {
    const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
    url.searchParams.set('latitude', resolvedLat.toFixed(4));
    url.searchParams.set('longitude', resolvedLon.toFixed(4));
    url.searchParams.set('current', 'pm10,pm2_5,us_aqi');
    url.searchParams.set('hourly', 'pm10,pm2_5,us_aqi');
    url.searchParams.set('past_hours', '24');
    url.searchParams.set('forecast_hours', '1');
    url.searchParams.set('timezone', 'UTC');

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      throw new Error(`Upstream Open-Meteo responded with status ${response.status}`);
    }

    const rawJson: unknown = await response.json();
    const parsed = OpenMeteoAirQualitySchema.parse(rawJson);

    const pm25Raw = parsed.current.pm2_5;
    const pm10Raw = parsed.current.pm10;
    const usAqiRaw = parsed.current.us_aqi;

    if (pm25Raw == null || usAqiRaw == null) {
      throw new Error('Open-Meteo returned null current particulate readings');
    }

    const pm25 = Math.round(pm25Raw * 10) / 10;
    const pm10 = Math.round((pm10Raw ?? pm25Raw * 1.4) * 10) / 10;
    const usAqi = Math.round(usAqiRaw);

    const trend: AirQualityTrendPoint[] = [];
    const totalPoints = parsed.hourly.time.length;
    const startIdx = Math.max(0, totalPoints - 13);

    for (let i = startIdx; i < totalPoints; i += 1) {
      const t = parsed.hourly.time[i];
      const hPm25 = parsed.hourly.pm2_5[i];
      const hPm10 = parsed.hourly.pm10[i];
      const hAqi = parsed.hourly.us_aqi[i];
      if (t && hPm25 != null && hAqi != null) {
        trend.push({
          timeIso: t,
          hourLabel: t.slice(11, 16),
          pm25: Math.round(hPm25 * 10) / 10,
          pm10: Math.round((hPm10 ?? hPm25 * 1.4) * 10) / 10,
          usAqi: Math.round(hAqi),
        });
      }
    }

    const severity = classifyUsAqi(usAqi);
    const indiaNaqiEstimate = estimateIndiaNaqi(pm25, pm10);
    const guidance = getHealthAndActivityGuidance(severity);

    const liveReading: AirQualityReading = {
      cityId: resolvedId,
      cityName: resolvedName,
      country: resolvedCountry,
      latitude: resolvedLat,
      longitude: resolvedLon,
      usAqi,
      indiaNaqiEstimate,
      pm25,
      pm10,
      dominantPollutant: pm25 * 1.8 >= pm10 ? 'PM2.5' : 'PM10',
      severity,
      categoryLabel: SEVERITY_META[severity].usLabel,
      indiaCategoryLabel: getIndiaNaqiCategoryLabel(indiaNaqiEstimate),
      trendDirection: calculateTrendDirection(trend),
      trend,
      healthGuidance: guidance.healthGuidance,
      outdoorActivityGuidance: guidance.outdoorActivityGuidance,
      precautions: guidance.precautions,
      dataMode: 'live',
      isLive: true,
      source: 'Open-Meteo Air Quality API (Copernicus CAMS Model)',
      lastUpdated: parsed.current.time.endsWith('Z')
        ? parsed.current.time
        : `${parsed.current.time}:00Z`,
    };

    airQualityCache.set(cacheKey, liveReading);
    return liveReading;
  } catch {
    if (targetCity) {
      return buildSampleReading(
        targetCity,
        'demo',
        'Live Open-Meteo API is currently unreachable or timed out. Showing clearly labeled sample demonstration readings.'
      );
    }
    throw new AirQualityServiceError(
      'Unable to reach live air-quality service for this custom location. Please select a curated city or try again shortly.',
      503
    );
  }
}

export async function searchCities(query: string): Promise<{
  results: GeocodedCityResult[];
  source: 'live' | 'curated-fallback';
}> {
  const normalized = query.trim().toLowerCase();
  const cached = geocodeCache.get(normalized);
  if (cached) {
    return { results: cached, source: 'live' };
  }

  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.searchParams.set('name', query.trim());
    url.searchParams.set('count', '6');
    url.searchParams.set('language', 'en');
    url.searchParams.set('format', 'json');

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`Geocode error ${response.status}`);
    }

    const rawJson: unknown = await response.json();
    const parsed = OpenMeteoGeocodeSchema.parse(rawJson);

    const results: GeocodedCityResult[] = (parsed.results ?? []).map((item, idx) => ({
      id: `geo-${item.id ?? idx}-${item.latitude.toFixed(2)}`,
      name: item.name,
      country: item.country ?? 'Global',
      regionLabel: item.admin1 ?? item.country ?? 'City',
      latitude: item.latitude,
      longitude: item.longitude,
    }));

    geocodeCache.set(normalized, results);
    return { results, source: 'live' };
  } catch {
    const localMatches: GeocodedCityResult[] = CURATED_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(normalized) ||
        c.country.toLowerCase().includes(normalized) ||
        c.regionLabel.toLowerCase().includes(normalized)
    ).map((c) => ({
      id: c.id,
      name: c.name,
      country: c.country,
      regionLabel: c.regionLabel,
      latitude: c.latitude,
      longitude: c.longitude,
    }));

    return { results: localMatches, source: 'curated-fallback' };
  }
}
