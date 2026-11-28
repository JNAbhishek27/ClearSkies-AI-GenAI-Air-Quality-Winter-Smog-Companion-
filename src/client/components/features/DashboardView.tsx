import { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Info,
  MapPin,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { SEVERITY_META } from '../../../shared/aqi.ts';
import { CURATED_CITIES } from '../../../shared/cities.ts';
import type {
  AirQualityReading,
  AqiStandard,
  NavigationSection,
} from '../../../shared/types.ts';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.ts';
import type { SelectedLocation } from '../../hooks/useAirQuality.ts';
import { PollutionTrendChart } from '../charts/PollutionTrendChart.tsx';
import { DataSourceBanner } from '../common/DataSourceBanner.tsx';
import { ResilientImage } from '../common/ResilientImage.tsx';
import { SeverityIndicator } from '../common/SeverityIndicator.tsx';

interface GeocodeSuggestion {
  id: string;
  name: string;
  country: string;
  regionLabel: string;
  latitude: number;
  longitude: number;
}

interface DashboardViewProps {
  reading: AirQualityReading;
  loading: boolean;
  error: string | null;
  aqiStandard: AqiStandard;
  onRefresh: () => void;
  onSelectLocation: (loc: SelectedLocation) => void;
  onChangeAqiStandard: (std: AqiStandard) => void;
  onNavigate: (section: NavigationSection) => void;
}

export function DashboardView({
  reading,
  loading,
  error,
  aqiStandard,
  onRefresh,
  onSelectLocation,
  onChangeAqiStandard,
  onNavigate,
}: DashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebouncedValue(searchQuery, 350);
  const [searchResults, setSearchResults] = useState<GeocodeSuggestion[]>([]);
  const [searching, setSearching] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [showScaleExplainer, setShowScaleExplainer] = useState(false);

  useEffect(() => {
    const q = debouncedQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    fetch(`/api/air-quality/geocode?q=${encodeURIComponent(q)}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((data: { results?: GeocodeSuggestion[] }) => {
        setSearchResults(data.results ?? []);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setSearchResults([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  const handleUseApproximateLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('Browser geolocation is unavailable. Please choose a city manually.');
      return;
    }

    setGeoStatus('Requesting city-level permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoStatus('Matched to your approximate regional coordinates.');
        onSelectLocation({
          lat: Math.round(pos.coords.latitude * 100) / 100,
          lon: Math.round(pos.coords.longitude * 100) / 100,
          cityName: 'Your Area',
          country: 'Approximate Location',
        });
      },
      () => {
        setGeoStatus('Location permission declined. Select any city from the list below.');
      },
      { enableHighAccuracy: false, timeout: 7000 }
    );
  };

  const primaryAqiValue =
    aqiStandard === 'INDIA_NAQI' ? reading.indiaNaqiEstimate : reading.usAqi;
  const primaryCategory =
    aqiStandard === 'INDIA_NAQI' ? reading.indiaCategoryLabel : reading.categoryLabel;
  const severityMeta = SEVERITY_META[reading.severity];

  const TrendIcon =
    reading.trendDirection === 'worsening'
      ? ArrowUpRight
      : reading.trendDirection === 'improving'
        ? ArrowDownRight
        : ArrowRight;

  return (
    <div className="space-y-6">
      {/* Header & City Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <p className="text-xs font-medium text-teal-800">
              ClearSkies Environmental Intelligence · City-Level Privacy Protected
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance">
              Air Quality &amp; Winter Smog Companion for {reading.cityName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 leading-relaxed">
              Monitor fine particulate exposure, plan safer daily routines, and explore practical
              low-emission steps for your household.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="city-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quick-Select City
              </label>
              <select
                id="city-select"
                value={reading.cityId.startsWith('geo-') || reading.cityId.startsWith('custom-') ? '' : reading.cityId}
                onChange={(e) => {
                  if (e.target.value) {
                    setGeoStatus(null);
                    onSelectLocation({ cityId: e.target.value });
                  }
                }}
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700"
              >
                <option value="" disabled>
                  Custom / Searched City
                </option>
                {CURATED_CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}, {city.country}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5 relative">
              <label htmlFor="city-search-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Search Any Global City
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="city-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type e.g. Pune, Chandigarh, Seoul..."
                  className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {(searchResults.length > 0 || searching) && searchQuery.trim().length >= 2 && (
                <ul
                  role="listbox"
                  aria-label="City search results"
                  className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                >
                  {searching && (
                    <li className="px-3 py-2 text-xs text-slate-500">Searching cities...</li>
                  )}
                  {searchResults.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSearchResults([]);
                          setGeoStatus(null);
                          onSelectLocation({
                            lat: item.latitude,
                            lon: item.longitude,
                            cityName: item.name,
                            country: item.country,
                          });
                        }}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-slate-100"
                      >
                        <span className="font-semibold text-slate-900">{item.name}</span>
                        <span className="text-slate-500">
                          {item.regionLabel}, {item.country}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="sm:col-span-2 flex items-end">
              <button
                type="button"
                onClick={handleUseApproximateLocation}
                className="inline-flex w-full min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
                title="Uses approximate city-level coordinates only"
              >
                <Compass className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Locate</span>
              </button>
            </div>
          </div>

          {geoStatus && (
            <p className="mt-2 text-xs text-slate-600" role="status">
              {geoStatus}
            </p>
          )}
        </div>

        <div className="lg:col-span-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-900 min-h-[200px]">
          <div className="relative h-full w-full">
            <ResilientImage
              src="/src/assets/images/hero_winter_air_1795828791636.jpg"
              alt="Calm urban winter boulevard lined with evergreen trees and a protected bicycle lane under crisp morning mist"
              fallbackTitle="Urban Clean Air Corridor"
              className="h-full w-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent flex flex-col justify-end p-5 text-white">
              <p className="text-xs font-medium text-teal-200">Selected Location</p>
              <div className="mt-1 flex items-center gap-1.5 text-base font-semibold">
                <MapPin className="h-4 w-4 text-teal-300 shrink-0" aria-hidden="true" />
                <span>
                  {reading.cityName}, {reading.country}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-300">
                {reading.latitude.toFixed(2)}°, {reading.longitude.toFixed(2)}°
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Transparent Data Mode Banner */}
      <DataSourceBanner reading={reading} loading={loading} onRefresh={onRefresh} />

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          {error}
        </div>
      )}

      {/* Primary KPI Strip (4 columns full width) */}
      <section aria-labelledby="aqi-metrics-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="aqi-metrics-heading" className="text-base font-semibold text-slate-900">
            Current Air Quality Snapshot
          </h2>
          <div className="inline-flex rounded-lg bg-slate-200/70 p-1" role="group" aria-label="AQI scale standard">
            <button
              type="button"
              onClick={() => onChangeAqiStandard('US_EPA')}
              className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                aqiStandard === 'US_EPA'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              US EPA AQI
            </button>
            <button
              type="button"
              onClick={() => onChangeAqiStandard('INDIA_NAQI')}
              className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                aqiStandard === 'INDIA_NAQI'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              India NAQI (Est.)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                {aqiStandard === 'INDIA_NAQI' ? 'India NAQI (Est.)' : 'US EPA AQI'}
              </span>
              <SeverityIndicator severity={reading.severity} customLabel={primaryCategory} />
            </div>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {primaryAqiValue}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {severityMeta.shortActionTag}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="text-xs font-semibold text-slate-600">Fine Particulates (PM2.5)</span>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {reading.pm25}{' '}
              <span className="text-sm font-normal text-slate-500">µg/m³</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              WHO 24-hr guideline: 15 µg/m³
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="text-xs font-semibold text-slate-600">Coarse Particulates (PM10)</span>
            <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {reading.pm10}{' '}
              <span className="text-sm font-normal text-slate-500">µg/m³</span>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Dominant pollutant: <strong className="text-slate-900">{reading.dominantPollutant}</strong>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <span className="text-xs font-semibold text-slate-600">Short-Term Trend</span>
            <div className="mt-3 flex items-center gap-2">
              <TrendIcon className="h-6 w-6 text-teal-700 shrink-0" aria-hidden="true" />
              <p className="text-2xl font-bold capitalize text-slate-900">
                {reading.trendDirection}
              </p>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Based on recent hourly progression
            </p>
          </div>
        </div>
      </section>

      {/* Health Guidance & Precautions + Trend Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-slate-900">
              <ShieldAlert className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
              <h2 className="text-lg font-semibold">Health &amp; Activity Guidance</h2>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500">General Health Context</p>
                <p className="mt-1 text-slate-800 leading-relaxed">{reading.healthGuidance}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Outdoor Activity Guidance</p>
                <p className="mt-1 font-medium text-slate-900 leading-relaxed">
                  {reading.outdoorActivityGuidance}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Immediate Precautions</p>
                <ul className="mt-1.5 space-y-1.5 text-slate-700 list-disc pl-4">
                  {reading.precautions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="min-h-[40px] rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              Open Daily Routine
            </button>
            <button
              type="button"
              onClick={() => onNavigate('family')}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              Family Protection
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <PollutionTrendChart
            points={reading.trend}
            cityName={reading.cityName}
            isLive={reading.isLive}
          />
        </div>
      </div>

      {/* AQI Scale & Regional Standards Explainer */}
      <section
        aria-labelledby="aqi-explainer-heading"
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
            <h2 id="aqi-explainer-heading" className="text-base font-semibold text-slate-900">
              Understanding AQI Scales &amp; Regional Differences
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowScaleExplainer((prev) => !prev)}
            aria-expanded={showScaleExplainer}
            className="min-h-[36px] rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
          >
            {showScaleExplainer ? 'Hide Scale Comparison' : 'Compare US EPA vs India NAQI'}
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          An AQI translates pollutant concentrations (such as PM2.5 and PM10) into a 0–500 scale,
          but national standards differ. Furthermore, single-number indices average over space or
          time and do not capture sudden roadside traffic plumes or indoor cooking smoke.
        </p>

        {showScaleExplainer && (
          <div className="mt-4 overflow-x-auto border-t border-slate-100 pt-4">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 pr-4 font-semibold">PM2.5 Range (µg/m³)</th>
                  <th className="py-2 px-4 font-semibold">US EPA AQI Category</th>
                  <th className="py-2 px-4 font-semibold">India CPCB NAQI Category</th>
                  <th className="py-2 pl-4 font-semibold">Practical Household Takeaway</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                <tr>
                  <td className="py-2.5 pr-4 font-mono tabular-nums">0 – 12 / 30</td>
                  <td className="py-2.5 px-4">Good (0–50)</td>
                  <td className="py-2.5 px-4">Good (0–50 up to 30 µg/m³)</td>
                  <td className="py-2.5 pl-4">Open windows freely; safe for outdoor exercise.</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono tabular-nums">35.5 – 60</td>
                  <td className="py-2.5 px-4">Unhealthy for Sensitive Groups (101–150)</td>
                  <td className="py-2.5 px-4">Satisfactory (51–100)</td>
                  <td className="py-2.5 pl-4">US EPA warns sensitive groups earlier than India NAQI breakpoints.</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono tabular-nums">90 – 150</td>
                  <td className="py-2.5 px-4">Unhealthy (151–200)</td>
                  <td className="py-2.5 px-4">Moderate to Poor (101–300)</td>
                  <td className="py-2.5 pl-4">Move workouts indoors; wear N95/FFP2 in heavy traffic.</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-mono tabular-nums">150.5 – 250+</td>
                  <td className="py-2.5 px-4">Very Unhealthy / Hazardous (201–500)</td>
                  <td className="py-2.5 px-4">Very Poor / Severe (301–500)</td>
                  <td className="py-2.5 pl-4">Stay indoors, seal drafts, run HEPA filtration, avoid non-essential trips.</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
