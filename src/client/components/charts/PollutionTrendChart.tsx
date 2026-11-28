import { useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import type { AirQualityTrendPoint } from '../../../shared/types.ts';

interface PollutionTrendChartProps {
  points: AirQualityTrendPoint[];
  cityName: string;
  isLive: boolean;
}

export function PollutionTrendChart({ points, cityName, isLive }: PollutionTrendChartProps) {
  const [metric, setMetric] = useState<'pm25' | 'usAqi'>('pm25');
  const [showTable, setShowTable] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(Math.max(0, points.length - 1));

  if (points.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        No hourly trend points are currently available for {cityName}.
      </div>
    );
  }

  const values = points.map((p) => (metric === 'pm25' ? p.pm25 : p.usAqi));
  const maxVal = Math.max(...values, metric === 'pm25' ? 60 : 100);
  const minVal = 0;

  const width = 680;
  const height = 220;
  const padLeft = 44;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const coords = points.map((pt, idx) => {
    const val = metric === 'pm25' ? pt.pm25 : pt.usAqi;
    const x =
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - ((val - minVal) / (maxVal - minVal || 1)) * plotH;
    return { x, y, val, pt };
  });

  const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPoints = `${coords[0].x.toFixed(1)},${padTop + plotH} ${polylinePoints} ${coords[coords.length - 1].x.toFixed(1)},${padTop + plotH}`;

  const activePoint = coords[Math.min(selectedIndex, coords.length - 1)] ?? coords[coords.length - 1];
  const yTicks = [0, Math.round(maxVal * 0.5), Math.round(maxVal)];

  return (
    <section
      aria-labelledby="trend-chart-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 id="trend-chart-heading" className="text-lg font-semibold text-slate-900">
            Recent Particulate &amp; AQI Trend
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            {cityName} · {isLive ? 'Observed/modeled hourly progression (UTC)' : 'Sample diurnal curve'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 p-1" role="group" aria-label="Chart metric selector">
            <button
              type="button"
              onClick={() => setMetric('pm25')}
              className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                metric === 'pm25'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              PM2.5 (µg/m³)
            </button>
            <button
              type="button"
              onClick={() => setMetric('usAqi')}
              className={`min-h-[32px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                metric === 'usAqi'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              US AQI
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            aria-expanded={showTable}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {showTable ? (
              <>
                <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Chart</span>
              </>
            ) : (
              <>
                <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Data Table</span>
              </>
            )}
          </button>
        </div>
      </div>

      {!showTable ? (
        <div className="mt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700">
            <span>
              Selected interval:{' '}
              <strong className="font-mono tabular-nums text-slate-900">
                {activePoint.pt.hourLabel} UTC
              </strong>
            </span>
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <span>PM2.5: {activePoint.pt.pm25} µg/m³</span>
              <span aria-hidden="true" className="text-slate-300">
                |
              </span>
              <span>PM10: {activePoint.pt.pm10} µg/m³</span>
              <span aria-hidden="true" className="text-slate-300">
                |
              </span>
              <span>US AQI: {activePoint.pt.usAqi}</span>
            </div>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={`Line chart showing ${metric === 'pm25' ? 'PM2.5 concentration' : 'US AQI'} trend for ${cityName}`}
              className="h-56 w-full select-none"
            >
              <defs>
                <linearGradient id="clearskiesAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f766e" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#0f766e" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {yTicks.map((tick) => {
                const y = padTop + plotH - ((tick - minVal) / (maxVal - minVal || 1)) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 font-mono text-[10px]"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              <polygon points={areaPoints} fill="url(#clearskiesAreaGrad)" />
              <polyline
                fill="none"
                stroke="#0f766e"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={polylinePoints}
              />

              {coords.map((c, idx) => {
                const isSelected = idx === Math.min(selectedIndex, coords.length - 1);
                const showLabel = idx === 0 || idx === coords.length - 1 || idx % 3 === 0;
                return (
                  <g key={c.pt.timeIso}>
                    {showLabel && (
                      <text
                        x={c.x}
                        y={height - 10}
                        textAnchor="middle"
                        className="fill-slate-500 font-mono text-[10px]"
                      >
                        {c.pt.hourLabel}
                      </text>
                    )}
                    <circle
                      cx={c.x}
                      cy={c.y}
                      r={isSelected ? 5.5 : 3.5}
                      fill={isSelected ? '#0f172a' : '#0f766e'}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      tabIndex={0}
                      role="button"
                      aria-label={`${c.pt.hourLabel} UTC: PM2.5 ${c.pt.pm25}, US AQI ${c.pt.usAqi}`}
                      onClick={() => setSelectedIndex(idx)}
                      onFocus={() => setSelectedIndex(idx)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedIndex(idx);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2 pr-4 font-semibold">Time (UTC)</th>
                <th className="py-2 px-4 text-right font-semibold">PM2.5 (µg/m³)</th>
                <th className="py-2 px-4 text-right font-semibold">PM10 (µg/m³)</th>
                <th className="py-2 pl-4 text-right font-semibold">US AQI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {points.map((pt) => (
                <tr key={pt.timeIso} className="hover:bg-slate-50">
                  <td className="py-2 pr-4 text-slate-800">{pt.hourLabel}</td>
                  <td className="py-2 px-4 text-right text-slate-900">{pt.pm25}</td>
                  <td className="py-2 px-4 text-right text-slate-700">{pt.pm10}</td>
                  <td className="py-2 pl-4 text-right font-semibold text-slate-900">{pt.usAqi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
