import { useState } from 'react';
import { HeartPulse, PhoneCall, Shield, Users } from 'lucide-react';
import type { AirQualityReading } from '../../../shared/types.ts';
import { FAMILY_GROUP_GUIDANCE, type FamilyGroupGuidance } from '../../data/domainContent.ts';
import { SeverityIndicator } from '../common/SeverityIndicator.tsx';

interface FamilyProtectionViewProps {
  reading: AirQualityReading;
}

export function FamilyProtectionView({ reading }: FamilyProtectionViewProps) {
  const [selectedGroup, setSelectedGroup] =
    useState<FamilyGroupGuidance['id']>('children');

  const activeGuidance =
    FAMILY_GROUP_GUIDANCE.find((g) => g.id === selectedGroup) ?? FAMILY_GROUP_GUIDANCE[0];

  const isElevated = reading.usAqi >= 101;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Family Protection Mode</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Preventive clean-air planning for vulnerable household members and daily commuters.
            General preventive guidance only—never replaces clinical advice from your doctor.
          </p>
        </div>
        <SeverityIndicator severity={reading.severity} />
      </div>

      {/* Location Risk Advisory */}
      <div
        className={`rounded-xl border p-4 text-sm ${
          isElevated
            ? 'border-amber-300 bg-amber-50 text-amber-950'
            : 'border-teal-200 bg-teal-50 text-teal-950'
        }`}
      >
        <div className="flex items-center gap-2 font-semibold">
          <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {reading.cityName} Alert Level: {reading.categoryLabel} (US AQI {reading.usAqi})
          </span>
        </div>
        <p className="mt-1 text-xs leading-relaxed">
          {reading.usAqi >= 201
            ? 'High risk for children, older adults, and respiratory conditions. Keep vulnerable family members indoors with filtered air and cancel outdoor school or athletic events.'
            : isElevated
              ? 'Elevated particulate exposure. Shorten outdoor exertion for sensitive family members and use properly fitted adult respirators on traffic-heavy commutes.'
              : 'Current background levels are lower, though busy roadside corridors can still spike during rush hour.'}
        </p>
      </div>

      {/* Group Selector Tabs */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Family member and commuter protection profiles"
      >
        {FAMILY_GROUP_GUIDANCE.map((group) => {
          const active = group.id === selectedGroup;
          return (
            <button
              key={group.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedGroup(group.id)}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {group.label}
            </button>
          );
        })}
      </div>

      {/* Active Guidance Panel */}
      <section
        role="tabpanel"
        aria-label={activeGuidance.label}
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-6"
      >
        <div className="border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2 text-teal-800 text-xs font-semibold">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Protection Focus · {activeGuidance.label}</span>
          </div>
          <h2 className="mt-1.5 text-lg font-bold text-slate-900">{activeGuidance.headline}</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Outdoor Activity Precautions</h3>
            <ul className="mt-2 list-disc pl-4 space-y-2 text-sm text-slate-700">
              {activeGuidance.outdoorPrecautions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Safer Commute &amp; School Planning
            </h3>
            <ul className="mt-2 list-disc pl-4 space-y-2 text-sm text-slate-700">
              {activeGuidance.commuteAndSchoolGuidance.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Indoor Exposure Reduction</h3>
            <ul className="mt-2 list-disc pl-4 space-y-2 text-sm text-slate-700">
              {activeGuidance.indoorExposureReduction.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-rose-950">
              <HeartPulse className="h-4 w-4 text-rose-700 shrink-0" aria-hidden="true" />
              <span>When to Seek Professional Medical Assistance</span>
            </h3>
            <ul className="mt-2 list-disc pl-4 space-y-2 text-xs text-rose-950 leading-relaxed">
              {activeGuidance.whenToSeekMedicalHelp.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-rose-900">
              <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                In acute breathing emergencies, contact local emergency medical services immediately.
              </span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
