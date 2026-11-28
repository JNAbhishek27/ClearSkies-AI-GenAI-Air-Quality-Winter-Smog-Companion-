import { useState } from 'react';
import { ArrowRight, Leaf } from 'lucide-react';
import { SUSTAINABLE_ALTERNATIVES, type SustainableAlternativeItem } from '../../data/domainContent.ts';

type CategoryFilter = 'all' | SustainableAlternativeItem['category'];

export function SustainableAlternativesView() {
  const [category, setCategory] = useState<CategoryFilter>('all');

  const items = SUSTAINABLE_ALTERNATIVES.filter(
    (item) => category === 'all' || item.category === category
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sustainable Everyday Alternatives</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Transparent side-by-side comparison of everyday commute, heating, and consumption
            choices—clearly distinguishing estimated emissions differences, practical benefits, and
            real-world limitations.
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-200/70 p-1" role="group" aria-label="Filter alternatives by category">
          {(
            [
              { id: 'all', label: 'All Choices' },
              { id: 'commute', label: 'Commute' },
              { id: 'energy', label: 'Energy & Heating' },
              { id: 'habits', label: 'Daily Habits' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-semibold text-teal-800 capitalize">
                <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.category} comparison</span>
              </span>
              <span className="font-mono capitalize">{item.impactType} data</span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-11 items-center rounded-lg bg-slate-50 p-3.5 border border-slate-100">
              <div className="sm:col-span-5">
                <p className="text-[11px] font-semibold text-slate-500">Conventional Choice</p>
                <p className="mt-0.5 text-sm font-medium text-slate-800">
                  {item.conventionalOption}
                </p>
              </div>
              <div className="sm:col-span-1 flex justify-center">
                <ArrowRight className="h-4 w-4 text-teal-700" aria-hidden="true" />
              </div>
              <div className="sm:col-span-5">
                <p className="text-[11px] font-semibold text-teal-800">Sustainable Alternative</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {item.sustainableAlternative}
                </p>
              </div>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div>
                <dt className="font-semibold text-slate-700">Estimated Emissions Difference</dt>
                <dd className="mt-0.5 font-medium text-teal-900">{item.estimatedEmissionsDiff}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Cost Considerations</dt>
                <dd className="mt-0.5 text-slate-600">{item.costConsiderations}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Practical Benefits</dt>
                <dd className="mt-0.5 text-slate-600">{item.practicalBenefits}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Limitations &amp; Caveats</dt>
                <dd className="mt-0.5 text-slate-600">{item.limitations}</dd>
              </div>
            </dl>

            <p className="border-t border-slate-100 pt-3 text-[11px] text-slate-500">
              <strong className="font-semibold text-slate-700">Assumptions:</strong>{' '}
              {item.assumptions}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
