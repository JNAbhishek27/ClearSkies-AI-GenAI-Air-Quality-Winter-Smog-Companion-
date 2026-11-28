import { useState } from 'react';
import { Check, ClipboardCopy, Database, Users } from 'lucide-react';
import type { AirQualityReading } from '../../../shared/types.ts';
import { COMMUNITY_CHALLENGES } from '../../data/domainContent.ts';
import { usePersistedState } from '../../hooks/usePersistedState.ts';
import { ResilientImage } from '../common/ResilientImage.tsx';

interface CommunityHubViewProps {
  reading: AirQualityReading;
}

interface CommunityLocalState {
  joinedChallengeIds: string[];
  completedChecklistItems: string[];
}

export function CommunityHubView({ reading }: CommunityHubViewProps) {
  const [state, setState] = usePersistedState<CommunityLocalState>(
    'clearskies_community_progress',
    {
      joinedChallengeIds: ['transit-switch'],
      completedChecklistItems: [],
    }
  );
  const [copiedNotice, setCopiedNotice] = useState(false);

  const toggleChallenge = (challengeId: string) => {
    setState((prev) => ({
      ...prev,
      joinedChallengeIds: prev.joinedChallengeIds.includes(challengeId)
        ? prev.joinedChallengeIds.filter((id) => id !== challengeId)
        : [...prev.joinedChallengeIds, challengeId],
    }));
  };

  const toggleChecklistItem = (key: string) => {
    setState((prev) => ({
      ...prev,
      completedChecklistItems: prev.completedChecklistItems.includes(key)
        ? prev.completedChecklistItems.filter((item) => item !== key)
        : [...prev.completedChecklistItems, key],
    }));
  };

  const handleCopySummary = async () => {
    const joinedTitles = COMMUNITY_CHALLENGES.filter((c) =>
      state.joinedChallengeIds.includes(c.id)
    ).map((c) => `- ${c.title}`);

    const summaryText = [
      `ClearSkies Community Clean-Air Pledge (${reading.cityName})`,
      `Current AQI: ${reading.usAqi} (${reading.categoryLabel})`,
      `Active pledges (${joinedTitles.length}):`,
      ...(joinedTitles.length > 0 ? joinedTitles : ['- Exploring community clean-air actions']),
      `Completed checklist actions: ${state.completedChecklistItems.length}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2500);
    } catch {
      setCopiedNotice(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Community Action Hub</h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Winter smog is a shared regional challenge. Coordinate carpooling, school no-idling
              zones, public transit shifts, and neighborhood energy conservation without tracking
              personal identities.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="text-xs text-slate-700">
              Your local pledges:{' '}
              <strong className="font-mono tabular-nums text-slate-900">
                {state.joinedChallengeIds.length}
              </strong>{' '}
              active ·{' '}
              <strong className="font-mono tabular-nums text-slate-900">
                {state.completedChecklistItems.length}
              </strong>{' '}
              checklist items completed
            </div>

            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
            >
              {copiedNotice ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied Pledge Summary</span>
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Pledge Summary</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200 bg-white min-h-[210px]">
          <ResilientImage
            src="/src/assets/images/community_clean_transit_1795828792144.jpg"
            alt="Electric urban metro tram and protected greenway bicycle lane with winter commuters"
            fallbackTitle="Community Clean Transit"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Explicit Demo Metric Transparency Notice */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50/80 px-4 py-3 text-xs text-amber-950"
      >
        <Database className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Demonstration Community Data Notice:</strong> Aggregate neighborhood participant
          counts shown below are clearly labeled <em>sample demonstration figures</em> to illustrate
          collective scale. Your personal challenge pledges and checklist items are saved privately
          in your browser only.
        </p>
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {COMMUNITY_CHALLENGES.map((challenge) => {
          const isJoined = state.joinedChallengeIds.includes(challenge.id);
          const displayCount = challenge.sampleParticipantsDemo + (isJoined ? 1 : 0);

          return (
            <article
              key={challenge.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                    <Users className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    <span className="font-mono tabular-nums">
                      {displayCount} sample participants (Demo)
                    </span>
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleChallenge(challenge.id)}
                    aria-pressed={isJoined}
                    className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isJoined
                        ? 'bg-teal-700 text-white hover:bg-teal-800'
                        : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {isJoined ? 'Joined Challenge' : 'Join Challenge'}
                  </button>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900">{challenge.title}</h2>
                  <p className="mt-1 text-sm text-slate-600">{challenge.description}</p>
                </div>

                <fieldset className="space-y-2 border-t border-slate-100 pt-3">
                  <legend className="text-xs font-semibold text-slate-700 mb-1">
                    Action Checklist
                  </legend>
                  {challenge.actionChecklist.map((step, idx) => {
                    const itemKey = `${challenge.id}:${idx}`;
                    const checked = state.completedChecklistItems.includes(itemKey);
                    return (
                      <label
                        key={itemKey}
                        className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleChecklistItem(itemKey)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700"
                        />
                        <span className={checked ? 'line-through text-slate-400' : ''}>
                          {step}
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              </div>

              <p className="border-t border-slate-100 pt-3 text-xs text-teal-900">
                <strong className="font-semibold">Expected benefit ({challenge.impactType}):</strong>{' '}
                {challenge.expectedBenefit}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
