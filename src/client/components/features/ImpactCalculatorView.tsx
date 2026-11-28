import { useMemo, useState } from 'react';
import { Calculator, Info } from 'lucide-react';
import {
  calculateEnvironmentalImpact,
  EMISSION_FACTORS,
  HOUSEHOLD_ACTIONS,
} from '../../../shared/emissions.ts';
import type { CommuteMode, ImpactCalculatorInput } from '../../../shared/types.ts';

interface ImpactCalculatorViewProps {
  defaultCommuteMode: CommuteMode;
  defaultDistanceKm: number;
}

export function ImpactCalculatorView({
  defaultCommuteMode,
  defaultDistanceKm,
}: ImpactCalculatorViewProps) {
  const [input, setInput] = useState<ImpactCalculatorInput>({
    dailyCommuteDistanceKm: defaultDistanceKm || 16,
    currentMode: defaultCommuteMode === 'metro_rail' ? 'petrol_car' : defaultCommuteMode,
    sustainableMode: 'metro_rail',
    commuteDaysPerWeek: 5,
    avoidedVehicleTripsPerWeek: 2,
    avgAvoidedTripKm: 8,
    selectedHouseholdActions: ['seal_drafts', 'led_standby'],
  });

  const [showFactorsTable, setShowFactorsTable] = useState(false);

  const result = useMemo(() => calculateEnvironmentalImpact(input), [input]);

  const toggleHouseholdAction = (id: string) => {
    setInput((prev) => ({
      ...prev,
      selectedHouseholdActions: prev.selectedHouseholdActions.includes(id)
        ? prev.selectedHouseholdActions.filter((item) => item !== id)
        : [...prev.selectedHouseholdActions, id],
    }));
  };

  const modeList = Object.values(EMISSION_FACTORS);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Environmental Impact Calculator</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Estimate approximate greenhouse gas (CO2e) savings from cleaner commute choices, avoided
          vehicle trips, and winter household energy actions using transparent emission factors.
        </p>
      </div>

      {/* Critical Scientific Distinction */}
      <div
        role="note"
        className="rounded-xl border border-teal-200 bg-teal-50/75 p-4 text-sm text-slate-900"
      >
        <div className="flex items-start gap-2.5">
          <Info className="h-5 w-5 text-teal-800 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              Important Distinction: CO2e Savings vs. Local PM2.5 Reduction
            </p>
            <p className="mt-1 text-xs text-slate-700 leading-relaxed">
              This calculator estimates <strong>CO2 equivalent (CO2e)</strong> greenhouse gas
              reductions. CO2e and local particulate smog (<strong>PM2.5</strong>) are different
              measurements: while cutting petrol or diesel vehicle trips reduces both tailpipe
              exhaust particulates and CO2e, city-wide PM2.5 concentration depends on regional
              meteorology, road dust, and collective community adoption—so individual CO2e numbers
              must never be misread as direct PM2.5 drops.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inputs Panel */}
        <section
          aria-labelledby="calculator-inputs-heading"
          className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calculator className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <h2 id="calculator-inputs-heading" className="text-base font-semibold text-slate-900">
              Commute &amp; Household Inputs
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-current-mode" className="block text-xs font-semibold text-slate-700 mb-1">
                Current / Baseline Transport
              </label>
              <select
                id="calc-current-mode"
                value={input.currentMode}
                onChange={(e) =>
                  setInput({ ...input, currentMode: e.target.value as CommuteMode })
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {modeList.map((m) => (
                  <option key={m.mode} value={m.mode}>
                    {m.label} ({m.kgCo2ePerPassengerKm} kg/km)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-sustainable-mode" className="block text-xs font-semibold text-slate-700 mb-1">
                Sustainable Alternative
              </label>
              <select
                id="calc-sustainable-mode"
                value={input.sustainableMode}
                onChange={(e) =>
                  setInput({ ...input, sustainableMode: e.target.value as CommuteMode })
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {modeList.map((m) => (
                  <option key={m.mode} value={m.mode}>
                    {m.label} ({m.kgCo2ePerPassengerKm} kg/km)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="calc-distance" className="block text-xs font-semibold text-slate-700 mb-1">
                Daily Commute Distance (km round trip)
              </label>
              <input
                id="calc-distance"
                type="number"
                min={0}
                max={500}
                value={input.dailyCommuteDistanceKm}
                onChange={(e) =>
                  setInput({
                    ...input,
                    dailyCommuteDistanceKm: Math.max(0, Math.min(500, Number(e.target.value) || 0)),
                  })
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="calc-days" className="block text-xs font-semibold text-slate-700 mb-1">
                Switched Commute Days / Week
              </label>
              <input
                id="calc-days"
                type="number"
                min={0}
                max={7}
                value={input.commuteDaysPerWeek}
                onChange={(e) =>
                  setInput({
                    ...input,
                    commuteDaysPerWeek: Math.max(0, Math.min(7, Number(e.target.value) || 0)),
                  })
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="calc-avoided-trips" className="block text-xs font-semibold text-slate-700 mb-1">
                Avoided Short Vehicle Trips / Week
              </label>
              <input
                id="calc-avoided-trips"
                type="number"
                min={0}
                max={30}
                value={input.avoidedVehicleTripsPerWeek}
                onChange={(e) =>
                  setInput({
                    ...input,
                    avoidedVehicleTripsPerWeek: Math.max(
                      0,
                      Math.min(30, Number(e.target.value) || 0)
                    ),
                  })
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="calc-avoided-km" className="block text-xs font-semibold text-slate-700 mb-1">
                Avg. Avoided Trip Distance (km)
              </label>
              <input
                id="calc-avoided-km"
                type="number"
                min={0}
                max={200}
                value={input.avgAvoidedTripKm}
                onChange={(e) =>
                  setInput({
                    ...input,
                    avgAvoidedTripKm: Math.max(0, Math.min(200, Number(e.target.value) || 0)),
                  })
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <fieldset className="border-t border-slate-100 pt-4">
            <legend className="text-xs font-semibold text-slate-700 mb-2.5">
              Household Energy &amp; Clean-Air Actions
            </legend>
            <div className="space-y-2.5">
              {HOUSEHOLD_ACTIONS.map((action) => {
                const checked = input.selectedHouseholdActions.includes(action.id);
                return (
                  <label
                    key={action.id}
                    className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 cursor-pointer hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleHouseholdAction(action.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700"
                    />
                    <div className="flex-1 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{action.label}</span>
                        <span className="font-mono tabular-nums text-teal-800">
                          ~{action.estimatedAnnualKgCo2e} kg CO2e/yr
                        </span>
                      </div>
                      <p className="mt-0.5 text-slate-600">{action.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* Results Panel */}
        <section
          aria-labelledby="calculator-results-heading"
          className="lg:col-span-5 space-y-5"
        >
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 id="calculator-results-heading" className="text-base font-semibold text-slate-900">
              Estimated CO2e Savings
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              All values are model-based estimates, not metered measurements.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs font-medium text-slate-600">Daily Average</p>
                <p
                  data-testid="daily-co2e-savings"
                  className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900"
                >
                  {result.dailyKgCo2eSaved}
                </p>
                <p className="text-[11px] text-slate-500">kg CO2e / day</p>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs font-medium text-slate-600">Weekly</p>
                <p
                  data-testid="weekly-co2e-savings"
                  className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900"
                >
                  {result.weeklyKgCo2eSaved}
                </p>
                <p className="text-[11px] text-slate-500">kg CO2e / week</p>
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs font-medium text-slate-600">Monthly</p>
                <p
                  data-testid="monthly-co2e-savings"
                  className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900"
                >
                  {result.monthlyKgCo2eSaved}
                </p>
                <p className="text-[11px] text-slate-500">kg CO2e / month</p>
              </div>

              <div className="rounded-lg bg-teal-50 border border-teal-200 p-4">
                <p className="text-xs font-semibold text-teal-900">Annual Total</p>
                <p
                  data-testid="annual-co2e-savings"
                  className="mt-1 font-mono text-2xl font-bold tabular-nums text-teal-950"
                >
                  {result.annualKgCo2eSaved}
                </p>
                <p className="text-[11px] text-teal-800">kg CO2e / year</p>
              </div>
            </div>

            <dl className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600">Commute mode shift (annual)</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900">
                  {result.commuteAnnualKgCo2eSaved} kg CO2e
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Avoided extra trips (annual)</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900">
                  {result.avoidedTripsAnnualKgCo2eSaved} kg CO2e
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Household actions (annual)</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900">
                  {result.householdAnnualKgCo2eSaved} kg CO2e
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Assumptions &amp; Methodology</h3>
              <button
                type="button"
                onClick={() => setShowFactorsTable((prev) => !prev)}
                aria-expanded={showFactorsTable}
                className="text-xs font-semibold text-teal-800 hover:underline"
              >
                {showFactorsTable ? 'Hide Factor Table' : 'View All Factors'}
              </button>
            </div>
            <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-600">
              {result.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {showFactorsTable && (
        <section
          aria-labelledby="emission-factors-table-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 overflow-x-auto"
        >
          <h2 id="emission-factors-table-heading" className="text-base font-semibold text-slate-900 mb-3">
            Reference Transport Emission Factors
          </h2>
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-4 font-semibold">Transport Mode</th>
                <th className="py-2 px-4 text-right font-semibold">kg CO2e / passenger-km</th>
                <th className="py-2 px-4 font-semibold">Source Reference</th>
                <th className="py-2 pl-4 font-semibold">Context Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {modeList.map((m) => (
                <tr key={m.mode}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900">{m.label}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                    {m.kgCo2ePerPassengerKm.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{m.sourceCitation}</td>
                  <td className="py-2.5 pl-4 text-slate-600">{m.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
