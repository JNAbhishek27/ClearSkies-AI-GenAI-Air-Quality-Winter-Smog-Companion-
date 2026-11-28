import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import type {
  AirQualityReading,
  DailyRoutinePlan,
  RoutinePeriodPlan,
  UserLifestyleProfile,
} from '../../../shared/types.ts';
import { buildBaselineDailyRoutine } from '../../data/baselineRoutines.ts';
import { SeverityIndicator } from '../common/SeverityIndicator.tsx';

interface RoutinePlannerViewProps {
  reading: AirQualityReading;
  profile: UserLifestyleProfile;
}

function PeriodIcon({ period }: { period: RoutinePeriodPlan['period'] }) {
  switch (period) {
    case 'morning':
      return <Sunrise className="h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />;
    case 'afternoon':
      return <Sun className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />;
    case 'evening':
      return <Sunset className="h-5 w-5 text-orange-700 shrink-0" aria-hidden="true" />;
    case 'night':
      return <Moon className="h-5 w-5 text-slate-700 shrink-0" aria-hidden="true" />;
  }
}

function safetyTagLabel(safety: RoutinePeriodPlan['outdoorSafety']): {
  label: string;
  classes: string;
} {
  switch (safety) {
    case 'safe_normal':
      return {
        label: 'Outdoor Activity Safe',
        classes: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      };
    case 'limit_exertion':
      return {
        label: 'Limit Prolonged Exertion',
        classes: 'bg-amber-50 text-amber-900 border-amber-300',
      };
    case 'avoid_outdoor':
      return {
        label: 'Stay Indoors / Avoid Exertion',
        classes: 'bg-rose-50 text-rose-950 border-rose-300',
      };
  }
}

export function RoutinePlannerView({ reading, profile }: RoutinePlannerViewProps) {
  const [plan, setPlan] = useState<DailyRoutinePlan>(() =>
    buildBaselineDailyRoutine(reading, profile)
  );
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setPlan(buildBaselineDailyRoutine(reading, profile));
    setAiError(null);
  }, [reading, profile]);

  const handleGenerateAiPlan = async () => {
    setLoadingAi(true);
    setAiError(null);

    try {
      const res = await fetch('/api/ai/routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profile,
          airQuality: {
            cityName: reading.cityName,
            country: reading.country,
            usAqi: reading.usAqi,
            pm25: reading.pm25,
            pm10: reading.pm10,
            severity: reading.severity,
            dataMode: reading.dataMode,
          },
        }),
      });

      const data = (await res.json()) as DailyRoutinePlan & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate personalized AI routine.');
      }

      setPlan(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to contact AI planner.';
      setAiError(msg);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Smart Daily Routine Planner</h1>
          <p className="mt-1 text-sm text-slate-600">
            Morning-to-night air quality schedule for {reading.cityName} tailored to AQI{' '}
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {reading.usAqi}
            </span>{' '}
            and your {profile.commuteMode.replace(/_/g, ' ')} commute.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SeverityIndicator severity={reading.severity} />
          <button
            type="button"
            onClick={() => void handleGenerateAiPlan()}
            disabled={loadingAi}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{loadingAi ? 'Personalizing...' : 'Personalize with Gemini AI'}</span>
          </button>
        </div>
      </div>

      {aiError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="h-5 w-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">AI Personalization Unavailable</p>
            <p className="mt-0.5 text-xs text-red-800">
              {aiError} Showing the deterministic established-guidance baseline schedule below.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
            <CalendarClock className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>
              {plan.sourceType === 'ai'
                ? 'Gemini Personalized Schedule'
                : 'Established Public-Health Baseline Schedule'}
            </span>
          </span>
          <span className="font-mono tabular-nums">
            {plan.cityName} · AQI {plan.aqiAtGeneration}
            {plan.cached ? ' · Cached' : ''}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-800 leading-relaxed">{plan.summary}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {plan.periods.map((block) => {
          const safetyMeta = safetyTagLabel(block.outdoorSafety);
          return (
            <section
              key={block.period}
              aria-labelledby={`period-${block.period}`}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <PeriodIcon period={block.period} />
                  <div>
                    <h2 id={`period-${block.period}`} className="text-base font-bold text-slate-900">
                      {block.label}
                    </h2>
                    <p className="font-mono text-xs tabular-nums text-slate-500">
                      {block.timeWindow}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${safetyMeta.classes}`}
                >
                  {safetyMeta.label}
                </span>
              </div>

              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Safer Commute</dt>
                  <dd className="mt-0.5 text-slate-800">{block.commuteAdvice}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Exercise &amp; Outdoor Timing</dt>
                  <dd className="mt-0.5 text-slate-800">{block.exerciseAdvice}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Ventilation &amp; Indoor Air</dt>
                  <dd className="mt-0.5 text-slate-800">{block.ventilationAndIndoor}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500">Low-Emission &amp; Energy Action</dt>
                  <dd className="mt-0.5 text-slate-800">{block.energyAndLowEmissionAction}</dd>
                </div>
              </dl>

              <div className="border-t border-slate-100 pt-3 text-xs text-slate-600">
                <strong className="font-semibold text-slate-800">Why this matters:</strong>{' '}
                {block.rationale} ·{' '}
                <span className="capitalize font-mono">{block.impactType} guidance</span>
              </div>
            </section>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-100/70 p-4 text-xs text-slate-700 space-y-1.5">
        <p className="font-semibold text-slate-900">Safety &amp; Uncertainty Notes</p>
        <p>{plan.safetyDisclaimer}</p>
        <ul className="list-disc pl-4 space-y-0.5">
          {plan.uncertainties.map((u) => (
            <li key={u}>{u}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
