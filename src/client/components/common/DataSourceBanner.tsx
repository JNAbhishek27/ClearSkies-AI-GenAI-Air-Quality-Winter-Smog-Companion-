import { Database, Radio, RefreshCw } from 'lucide-react';
import type { AirQualityReading } from '../../../shared/types.ts';

interface DataSourceBannerProps {
  reading: AirQualityReading;
  loading: boolean;
  onRefresh: () => void;
}

export function DataSourceBanner({ reading, loading, onRefresh }: DataSourceBannerProps) {
  const formattedTime = (() => {
    try {
      return new Date(reading.lastUpdated).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return reading.lastUpdated;
    }
  })();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
        reading.isLive
          ? 'border-teal-200 bg-teal-50/70 text-slate-800'
          : 'border-amber-300 bg-amber-50/80 text-slate-900'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          {reading.isLive ? (
            <Radio className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
          ) : (
            <Database className="h-4 w-4 text-amber-800 shrink-0" aria-hidden="true" />
          )}
          <span>{reading.isLive ? 'Live Air Quality Feed' : 'Sample Demonstration Data'}</span>
        </span>
        <span aria-hidden="true" className="text-slate-400">
          ·
        </span>
        <span className="text-slate-700">{reading.source}</span>
        <span aria-hidden="true" className="text-slate-400">
          ·
        </span>
        <span className="font-mono text-xs tabular-nums text-slate-600">
          Updated {formattedTime}
        </span>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-50 whitespace-nowrap shrink-0"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
        <span>{loading ? 'Updating...' : 'Refresh'}</span>
      </button>

      {reading.fallbackNotice && (
        <p className="w-full text-xs text-amber-950">{reading.fallbackNotice}</p>
      )}
    </div>
  );
}
