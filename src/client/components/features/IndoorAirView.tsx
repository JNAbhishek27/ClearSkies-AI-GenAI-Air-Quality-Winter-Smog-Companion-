import { useState } from 'react';
import { AlertTriangle, CheckSquare, ShieldCheck, Wind } from 'lucide-react';
import type { AirQualityReading } from '../../../shared/types.ts';
import {
  type EvidenceTier,
  type HouseholdEnvironmentFilter,
  INDOOR_AIR_GUIDES,
} from '../../data/domainContent.ts';
import { ResilientImage } from '../common/ResilientImage.tsx';

interface IndoorAirViewProps {
  reading: AirQualityReading;
}

const ENVIRONMENT_TABS: Array<{ id: HouseholdEnvironmentFilter; label: string }> = [
  { id: 'all', label: 'All Homes' },
  { id: 'small_apartment', label: 'Small Apartments' },
  { id: 'large_home', label: 'Large Homes' },
  { id: 'budget_conscious', label: 'Budget-Conscious' },
  { id: 'no_purifier', label: 'Without Air Purifier' },
];

export function IndoorAirView({ reading }: IndoorAirViewProps) {
  const [envFilter, setEnvFilter] = useState<HouseholdEnvironmentFilter>('all');
  const [evidenceFilter, setEvidenceFilter] = useState<'all' | EvidenceTier>('all');

  const filteredGuides = INDOOR_AIR_GUIDES.filter((guide) => {
    const envMatch = envFilter === 'all' || guide.environments.includes(envFilter);
    const evMatch = evidenceFilter === 'all' || guide.evidenceTier === evidenceFilter;
    return envMatch && evMatch;
  });

  const shouldCloseWindows = reading.usAqi >= 151;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Indoor Air Quality Optimizer</h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Practical, evidence-conscious strategies to reduce indoor PM2.5, cooking fumes, and
              winter smog infiltration—whether you own a HEPA unit or rely on zero-cost household
              practices.
            </p>
          </div>

          <div
            className={`mt-5 rounded-lg border p-4 text-sm ${
              shouldCloseWindows
                ? 'border-amber-300 bg-amber-50 text-amber-950'
                : 'border-teal-200 bg-teal-50 text-teal-950'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              <Wind className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Current Ventilation Guidance for {reading.cityName} (AQI {reading.usAqi})
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed">
              {shouldCloseWindows
                ? 'Outdoor pollution is elevated. Keep exterior windows sealed during morning and evening peaks, run kitchen exhaust while cooking, and filter indoor air if available.'
                : 'Outdoor conditions allow scheduled midday cross-ventilation (10–15 minutes) to clear indoor CO2 and cooking moisture while monitoring hourly AQI.'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200 bg-white min-h-[210px]">
          <ResilientImage
            src="/src/assets/images/indoor_clean_ventilation_1795828791336.jpg"
            alt="Bright living room with a matte white HEPA air purifier beside sealed windows overlooking a winter city"
            fallbackTitle="Clean Indoor Living Space"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Important Safety & Myth-Busting Guardrails */}
      <section
        aria-labelledby="indoor-safety-myths"
        className="rounded-xl border border-rose-200 bg-rose-50/70 p-5"
      >
        <div className="flex items-center gap-2 text-rose-950">
          <AlertTriangle className="h-5 w-5 text-rose-700 shrink-0" aria-hidden="true" />
          <h2 id="indoor-safety-myths" className="text-base font-semibold">
            Critical Safety Rules &amp; Common Misconceptions
          </h2>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 text-xs text-rose-950 md:grid-cols-2">
          <div>
            <p className="font-semibold">Never use ozone generators or ozone-emitting ionizers</p>
            <p className="mt-1 text-rose-900 leading-relaxed">
              Ozone reacts with indoor surfaces to create lung-irritating chemical byproducts and
              does not safely remove fine particulate matter in occupied homes.
            </p>
          </div>
          <div>
            <p className="font-semibold">Houseplants do not clear severe winter PM2.5 smog</p>
            <p className="mt-1 text-rose-900 leading-relaxed">
              While indoor plants add welcome greenery, peer-reviewed chamber studies confirm they
              cannot meaningfully filter severe PM2.5 pollution at residential air-exchange rates.
              Rely on source reduction, exhaust, and mechanical MERV/HEPA filtration.
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by home profile">
          {ENVIRONMENT_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setEnvFilter(tab.id)}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                envFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="evidence-filter" className="text-xs font-semibold text-slate-700">
            Evidence Level:
          </label>
          <select
            id="evidence-filter"
            value={evidenceFilter}
            onChange={(e) => setEvidenceFilter(e.target.value as 'all' | EvidenceTier)}
            className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-800"
          >
            <option value="all">All Practices</option>
            <option value="strong_evidence">Strong Evidence Only</option>
            <option value="housekeeping_practice">General Housekeeping</option>
          </select>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredGuides.map((guide) => (
          <article
            key={guide.id}
            className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                  {guide.evidenceTier === 'strong_evidence' ? (
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {guide.evidenceTier === 'strong_evidence'
                      ? 'Strong Evidence'
                      : 'Housekeeping Practice'}
                  </span>
                </span>
                <span className="font-mono text-xs text-slate-500 capitalize">
                  {guide.impactType} impact
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900">{guide.title}</h3>
              <p className="text-sm text-slate-800">
                <strong className="font-semibold">Action:</strong> {guide.action}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong className="font-semibold text-slate-800">Why it matters:</strong>{' '}
                {guide.whyItMatters}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong className="font-semibold text-slate-800">How to implement:</strong>{' '}
                {guide.howToImplement}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs text-teal-900">
              <strong className="font-semibold">Expected benefit:</strong> {guide.expectedBenefit}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
