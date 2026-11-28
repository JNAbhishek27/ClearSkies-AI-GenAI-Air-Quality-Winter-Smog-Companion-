import type {
  AirQualityReading,
  AirQualityTrendPoint,
  AqiSeverityLevel,
  CityOption,
  DataMode,
} from './types.ts';

export interface SeverityVisualMeta {
  level: AqiSeverityLevel;
  usLabel: string;
  indiaEquivalentRange: string;
  badgeClass: string;
  barClass: string;
  textClass: string;
  shortActionTag: string;
}

export const SEVERITY_META: Record<AqiSeverityLevel, SeverityVisualMeta> = {
  good: {
    level: 'good',
    usLabel: 'Good',
    indiaEquivalentRange: 'Good (0–50 NAQI)',
    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    barClass: 'bg-emerald-600',
    textClass: 'text-emerald-800',
    shortActionTag: 'Normal outdoor activity',
  },
  moderate: {
    level: 'moderate',
    usLabel: 'Moderate',
    indiaEquivalentRange: 'Satisfactory (51–100 NAQI)',
    badgeClass: 'bg-teal-50 text-teal-900 border-teal-200',
    barClass: 'bg-teal-600',
    textClass: 'text-teal-800',
    shortActionTag: 'Monitor sensitive groups',
  },
  sensitive: {
    level: 'sensitive',
    usLabel: 'Unhealthy for Sensitive Groups',
    indiaEquivalentRange: 'Moderate (101–200 NAQI)',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
    barClass: 'bg-amber-600',
    textClass: 'text-amber-900',
    shortActionTag: 'Reduce prolonged outdoor exertion',
  },
  unhealthy: {
    level: 'unhealthy',
    usLabel: 'Unhealthy',
    indiaEquivalentRange: 'Poor (201–300 NAQI)',
    badgeClass: 'bg-orange-50 text-orange-950 border-orange-300',
    barClass: 'bg-orange-600',
    textClass: 'text-orange-900',
    shortActionTag: 'Move exercise indoors',
  },
  very_unhealthy: {
    level: 'very_unhealthy',
    usLabel: 'Very Unhealthy',
    indiaEquivalentRange: 'Very Poor (301–400 NAQI)',
    badgeClass: 'bg-rose-50 text-rose-950 border-rose-300',
    barClass: 'bg-rose-700',
    textClass: 'text-rose-900',
    shortActionTag: 'Avoid outdoor exertion',
  },
  hazardous: {
    level: 'hazardous',
    usLabel: 'Hazardous',
    indiaEquivalentRange: 'Severe (401–500 NAQI)',
    badgeClass: 'bg-red-100 text-red-950 border-red-400',
    barClass: 'bg-red-800',
    textClass: 'text-red-900',
    shortActionTag: 'Stay indoors & filter air',
  },
};

export function classifyUsAqi(usAqi: number): AqiSeverityLevel {
  if (usAqi <= 50) return 'good';
  if (usAqi <= 100) return 'moderate';
  if (usAqi <= 150) return 'sensitive';
  if (usAqi <= 200) return 'unhealthy';
  if (usAqi <= 300) return 'very_unhealthy';
  return 'hazardous';
}

/**
 * Estimates India National Air Quality Index (CPCB NAQI) sub-index from 24h-equivalent
 * PM2.5 and PM10 concentrations using official CPCB linear breakpoint tables.
 * Note: Real-time hourly concentrations are shown as an instantaneous estimate; official
 * CPCB daily NAQI uses 24-hour rolling averages across at least 3 pollutants.
 */
function calcLinearSubIndex(
  conc: number,
  breakpoints: ReadonlyArray<readonly [number, number, number, number]>
): number {
  const safeConc = Math.max(0, conc);
  for (const [cLow, cHigh, iLow, iHigh] of breakpoints) {
    if (safeConc <= cHigh) {
      return Math.round(((iHigh - iLow) / (cHigh - cLow)) * (safeConc - cLow) + iLow);
    }
  }
  return 500;
}

const INDIA_PM25_BREAKPOINTS: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 30, 0, 50],
  [30, 60, 51, 100],
  [60, 90, 101, 200],
  [90, 120, 201, 300],
  [120, 250, 301, 400],
  [250, 500, 401, 500],
];

const INDIA_PM10_BREAKPOINTS: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 50, 0, 50],
  [50, 100, 51, 100],
  [100, 250, 101, 200],
  [250, 350, 201, 300],
  [350, 430, 301, 400],
  [430, 600, 401, 500],
];

export function estimateIndiaNaqi(pm25: number, pm10: number): number {
  const pm25Sub = calcLinearSubIndex(pm25, INDIA_PM25_BREAKPOINTS);
  const pm10Sub = calcLinearSubIndex(pm10, INDIA_PM10_BREAKPOINTS);
  return Math.min(500, Math.max(pm25Sub, pm10Sub));
}

export function getIndiaNaqiCategoryLabel(naqi: number): string {
  if (naqi <= 50) return 'Good';
  if (naqi <= 100) return 'Satisfactory';
  if (naqi <= 200) return 'Moderate';
  if (naqi <= 300) return 'Poor';
  if (naqi <= 400) return 'Very Poor';
  return 'Severe';
}

export function getHealthAndActivityGuidance(severity: AqiSeverityLevel): {
  healthGuidance: string;
  outdoorActivityGuidance: string;
  precautions: string[];
} {
  switch (severity) {
    case 'good':
      return {
        healthGuidance:
          'Air quality poses minimal risk for most residents under standard guidelines.',
        outdoorActivityGuidance:
          'Safe for outdoor exercise, walking, and cycling. Ventilate indoor rooms freely.',
        precautions: [
          'Open windows for cross-ventilation to clear indoor CO2 and cooking fumes.',
          'Prefer walking, cycling, or public transit to keep neighborhood emissions low.',
        ],
      };
    case 'moderate':
      return {
        healthGuidance:
          'Acceptable for most people; unusually sensitive individuals with asthma or COPD may notice mild irritation during heavy exertion.',
        outdoorActivityGuidance:
          'Outdoor activity is generally fine. Sensitive individuals should monitor symptoms during prolonged outdoor exercise.',
        precautions: [
          'Ventilate indoors during midday when atmospheric mixing is highest.',
          'Use kitchen exhaust fans when cooking to prevent indoor PM2.5 buildup.',
        ],
      };
    case 'sensitive':
      return {
        healthGuidance:
          'Children, older adults, and people with heart or lung conditions face elevated risk of respiratory irritation.',
        outdoorActivityGuidance:
          'Sensitive groups should shorten outdoor workouts and avoid busy roadside corridors during rush hour.',
        precautions: [
          'Keep children and older adults away from high-traffic roads during peak commute hours.',
          'Switch solo vehicle trips to metro, bus, or carpooling where feasible.',
          'Run HEPA filtration or keep windows closed during morning and late-evening peaks.',
        ],
      };
    case 'unhealthy':
      return {
        healthGuidance:
          'Everyone may begin to experience respiratory irritation; sensitive groups face more pronounced effects.',
        outdoorActivityGuidance:
          'Move vigorous outdoor workouts indoors. Limit prolonged outdoor time, especially near traffic.',
        precautions: [
          'Reschedule outdoor sports and morning jogs to indoor spaces.',
          'Adults commuting outdoors in smog should wear a well-fitted N95/FFP2 respirator.',
          'Close gaps around windows/doors and use wet mopping instead of dry sweeping.',
        ],
      };
    case 'very_unhealthy':
      return {
        healthGuidance:
          'Health alert: risk of acute respiratory and cardiovascular stress increases across the general population.',
        outdoorActivityGuidance:
          'Avoid outdoor physical exertion. Keep children, older adults, and sensitive family members indoors.',
        precautions: [
          'Cancel outdoor exercise and school outdoor assemblies; shift to indoor activities.',
          'Use certified HEPA air filtration if available and keep indoor sources (incense, frying smoke, candles) near zero.',
          'Wear a properly sealed N95/FFP2 respirator for unavoidable commutes.',
          'Avoid non-essential private vehicle trips to avoid adding local tailpipe emissions.',
        ],
      };
    case 'hazardous':
      return {
        healthGuidance:
          'Emergency-level pollution: serious risk of respiratory distress even for healthy individuals.',
        outdoorActivityGuidance:
          'Stay indoors as much as possible. Do not perform outdoor exercise under any circumstances.',
        precautions: [
          'Remain indoors with windows sealed; run HEPA filtration continuously in occupied rooms.',
          'Postpone non-essential travel and work or study remotely if permitted.',
          'Wear a well-fitted N95/FFP2 mask for essential outdoor transit.',
          'Follow official local municipal GRAP / health advisories and seek medical care for breathing difficulty or chest discomfort.',
        ],
      };
  }
}

export function calculateTrendDirection(
  points: AirQualityTrendPoint[]
): 'improving' | 'worsening' | 'stable' {
  if (points.length < 4) return 'stable';
  const recent = points.slice(-3);
  const earlier = points.slice(-6, -3);
  if (earlier.length === 0) return 'stable';

  const avgRecent = recent.reduce((acc, p) => acc + p.pm25, 0) / recent.length;
  const avgEarlier = earlier.reduce((acc, p) => acc + p.pm25, 0) / earlier.length;
  const delta = avgRecent - avgEarlier;

  if (delta > 5) return 'worsening';
  if (delta < -5) return 'improving';
  return 'stable';
}

export function buildSampleReading(
  city: CityOption,
  dataMode: DataMode = 'demo',
  fallbackNotice?: string
): AirQualityReading {
  const { usAqi, pm25, pm10, hourlyPm25, hourlyUsAqi } = city.sampleBaseline;
  const severity = classifyUsAqi(usAqi);
  const indiaNaqiEstimate = estimateIndiaNaqi(pm25, pm10);
  const guidance = getHealthAndActivityGuidance(severity);

  const now = new Date();
  const trend: AirQualityTrendPoint[] = hourlyPm25.map((val, idx) => {
    const pointTime = new Date(now.getTime() - (hourlyPm25.length - 1 - idx) * 2 * 3600 * 1000);
    const hourStr = pointTime.toISOString().slice(11, 16);
    return {
      timeIso: pointTime.toISOString(),
      hourLabel: hourStr,
      pm25: val,
      pm10: Math.round(val * 1.42 * 10) / 10,
      usAqi: hourlyUsAqi[idx] ?? usAqi,
    };
  });

  return {
    cityId: city.id,
    cityName: city.name,
    country: city.country,
    latitude: city.latitude,
    longitude: city.longitude,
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
    dataMode,
    isLive: false,
    source: 'ClearSkies Winter Smog Demonstration Dataset (Sample Data)',
    lastUpdated: now.toISOString(),
    fallbackNotice,
  };
}

/**
 * Ensures safety: never allow AI or downstream callers to classify high pollution as safe
 * or recommend outdoor physical activity when AQI >= 151.
 */
export function isOutdoorExerciseUnsafe(usAqi: number): boolean {
  return usAqi >= 151;
}
