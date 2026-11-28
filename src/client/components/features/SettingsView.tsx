import { useState } from 'react';
import { CheckCircle2, RotateCcw, Settings2 } from 'lucide-react';
import type { AppSettings, AqiStandard } from '../../../shared/types.ts';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetAllData: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetAllData,
}: SettingsViewProps) {
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleReset = () => {
    onResetAllData();
    setResetSuccess(true);
    window.setTimeout(() => setResetSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings &amp; Privacy Controls</h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure data modes, preferred regional AQI standard, accessibility options, and manage
          locally stored browser preferences.
        </p>
      </div>

      <section
        aria-labelledby="data-mode-settings"
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Settings2 className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h2 id="data-mode-settings" className="text-base font-semibold text-slate-900">
            Air Quality Data &amp; Display Standard
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <label htmlFor="setting-demo-mode" className="text-sm font-semibold text-slate-900">
                Sample Demonstration Mode Only
              </label>
              <p className="text-xs text-slate-600">
                Use offline sample winter smog datasets instead of fetching live Open-Meteo
                telemetry.
              </p>
            </div>
            <input
              id="setting-demo-mode"
              type="checkbox"
              checked={settings.preferDemoMode}
              onChange={(e) =>
                onUpdateSettings({ ...settings, preferDemoMode: e.target.checked })
              }
              className="h-5 w-5 rounded border-slate-300 text-teal-700"
            />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <label htmlFor="setting-aqi-standard" className="block text-sm font-semibold text-slate-900">
              Primary AQI Scale Display
            </label>
            <p className="text-xs text-slate-600 mb-2">
              Choose whether the Dashboard KPI leads with US EPA AQI or estimated India CPCB NAQI.
            </p>
            <select
              id="setting-aqi-standard"
              value={settings.aqiStandard}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  aqiStandard: e.target.value as AqiStandard,
                })
              }
              className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="US_EPA">US EPA AQI (0–500)</option>
              <option value="INDIA_NAQI">India CPCB NAQI Estimate (0–500)</option>
            </select>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="accessibility-settings"
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <h2 id="accessibility-settings" className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-3">
          Accessibility Preferences
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <label htmlFor="setting-reduced-motion" className="text-sm font-semibold text-slate-900">
              Reduce Interface Motion
            </label>
            <p className="text-xs text-slate-600">
              Minimizes UI transitions across charts and panels (also respects OS reduced-motion).
            </p>
          </div>
          <input
            id="setting-reduced-motion"
            type="checkbox"
            checked={settings.reducedMotion}
            onChange={(e) =>
              onUpdateSettings({ ...settings, reducedMotion: e.target.checked })
            }
            className="h-5 w-5 rounded border-slate-300 text-teal-700"
          />
        </div>
      </section>

      <section
        aria-labelledby="privacy-storage-settings"
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <h2 id="privacy-storage-settings" className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-3">
          Privacy &amp; Local Browser Data
        </h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          ClearSkies AI minimizes personal data collection. No street addresses, user accounts, or
          API keys are stored in the browser. Only your selected city, general lifestyle preferences,
          settings, and community checklist state are stored locally on this device.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-900 hover:bg-red-100"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset All Local Preferences</span>
          </button>

          {resetSuccess && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800" role="status">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Local preferences restored to defaults.</span>
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
