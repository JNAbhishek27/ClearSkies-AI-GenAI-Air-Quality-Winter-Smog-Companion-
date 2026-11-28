import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  HelpCircle,
  Send,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  AiAssistantResponse,
  AiRecommendationItem,
  AirQualityReading,
  CommuteMode,
  IndoorSetup,
  SessionMessage,
  UserLifestyleProfile,
} from '../../../shared/types.ts';
import { SeverityIndicator } from '../common/SeverityIndicator.tsx';

const SUGGESTED_QUESTIONS = [
  'How should my family plan tomorrow during severe smog?',
  'Is it better to walk, cycle, or use public transport today?',
  'How can I improve indoor air quality without expensive equipment?',
  'What should children avoid during severe pollution?',
  'How can I reduce my household’s pollution footprint?',
  'What can I do if I cannot afford an air purifier?',
];

interface AssistantViewProps {
  reading: AirQualityReading;
  profile: UserLifestyleProfile;
  onUpdateProfile: (next: UserLifestyleProfile) => void;
  messages: SessionMessage[];
  onAddMessage: (msg: SessionMessage) => void;
  onClearMessages: () => void;
}

function RecommendationCard({ item }: { item: AiRecommendationItem }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="capitalize font-medium">{item.priority} priority</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize font-mono">{item.impactType} impact</span>
        </div>
      </div>
      <p className="text-sm text-slate-800">
        <strong className="font-semibold">Action:</strong> {item.action}
      </p>
      <p className="text-xs text-slate-700">
        <strong className="font-semibold">Why it matters:</strong> {item.reason}
      </p>
      <p className="text-xs text-slate-700">
        <strong className="font-semibold">How to implement:</strong> {item.howToImplement}
      </p>
      <p className="text-xs text-teal-900">
        <strong className="font-semibold">Expected benefit &amp; impact:</strong> {item.benefit} —{' '}
        {item.expectedImpact}
      </p>
    </div>
  );
}

export function AssistantView({
  reading,
  profile,
  onUpdateProfile,
  messages,
  onAddMessage,
  onClearMessages,
}: AssistantViewProps) {
  const [question, setQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showProfileForm, setShowProfileForm] = useState(true);

  const submitQuestion = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (trimmed.length < 3 || submitting) {
      setErrorMsg('Please enter at least 3 characters for your question.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const historyPayload = messages
        .filter((m) => m.response)
        .slice(-3)
        .map((m) => ({
          question: m.question,
          summary: m.response?.summary ?? '',
        }));

      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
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
          history: historyPayload,
        }),
      });

      const payload = (await res.json()) as AiAssistantResponse & { error?: string };

      if (!res.ok) {
        throw new Error(payload.error || 'Unable to generate AI recommendations.');
      }

      onAddMessage({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        question: trimmed,
        timestamp: new Date().toISOString(),
        response: payload,
      });
      setQuestion('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected error contacting AI service.';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuestion(question);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Clean-Air Assistant</h1>
          <p className="mt-1 text-sm text-slate-600">
            Tailored winter smog guidance for {reading.cityName} (AQI{' '}
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {reading.usAqi}
            </span>{' '}
            · {reading.isLive ? 'Live feed' : 'Sample dataset'}). City-level only—never enter
            street addresses or personal medical records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <SeverityIndicator severity={reading.severity} />
          <button
            type="button"
            onClick={() => setShowProfileForm((prev) => !prev)}
            aria-expanded={showProfileForm}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showProfileForm ? 'Hide Lifestyle Context' : 'Edit Lifestyle Context'}</span>
          </button>
        </div>
      </div>

      {/* Household Lifestyle Context Panel */}
      {showProfileForm && (
        <section
          aria-labelledby="lifestyle-context-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 id="lifestyle-context-heading" className="text-base font-semibold text-slate-900">
              Household &amp; Lifestyle Context
            </h2>
            <span className="text-xs text-slate-500">
              Stored locally in your browser · Used to personalize AI responses
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="profile-household-size" className="block text-xs font-semibold text-slate-700 mb-1">
                Household Size
              </label>
              <input
                id="profile-household-size"
                type="number"
                min={1}
                max={20}
                value={profile.householdSize}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    householdSize: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
                  })
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="profile-commute-mode" className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Commute Mode
              </label>
              <select
                id="profile-commute-mode"
                value={profile.commuteMode}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, commuteMode: e.target.value as CommuteMode })
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="petrol_car">Petrol Car (Solo)</option>
                <option value="diesel_car">Diesel Car (Solo)</option>
                <option value="two_wheeler">Scooter / Motorcycle</option>
                <option value="carpool">Carpool</option>
                <option value="bus">Public Bus</option>
                <option value="metro_rail">Metro / Urban Rail</option>
                <option value="electric_car">Electric Car</option>
                <option value="bicycle_walk">Walk / Bicycle</option>
                <option value="remote">Work From Home</option>
              </select>
            </div>

            <div>
              <label htmlFor="profile-commute-km" className="block text-xs font-semibold text-slate-700 mb-1">
                Daily Round-Trip Commute (km)
              </label>
              <input
                id="profile-commute-km"
                type="number"
                min={0}
                max={300}
                value={profile.commuteDistanceKm}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    commuteDistanceKm: Math.max(0, Math.min(300, Number(e.target.value) || 0)),
                  })
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="profile-indoor-setup" className="block text-xs font-semibold text-slate-700 mb-1">
                Indoor Air Setup
              </label>
              <select
                id="profile-indoor-setup"
                value={profile.indoorSetup}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, indoorSetup: e.target.value as IndoorSetup })
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="hepa_purifier">HEPA Air Purifier Available</option>
                <option value="hvac_merv">Central HVAC / MERV Filter</option>
                <option value="basic_ventilation">Window Ventilation &amp; Exhaust Fans</option>
                <option value="no_purifier">No Air Purifier (Budget Focus)</option>
              </select>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="profile-outdoor-habits" className="block text-xs font-semibold text-slate-700 mb-1">
                Outdoor Routine / Habits
              </label>
              <input
                id="profile-outdoor-habits"
                type="text"
                maxLength={200}
                value={profile.outdoorHabits}
                onChange={(e) => onUpdateProfile({ ...profile, outdoorHabits: e.target.value })}
                placeholder="e.g. Morning walk, school drop-off"
                className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="profile-budget" className="block text-xs font-semibold text-slate-700 mb-1">
                Budget Preference
              </label>
              <select
                id="profile-budget"
                value={profile.budgetTier}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    budgetTier: e.target.value as UserLifestyleProfile['budgetTier'],
                  })
                }
                className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="budget_conscious">Budget-Conscious / Low-Cost First</option>
                <option value="standard">Balanced Practical Options</option>
                <option value="flexible">Open to Equipment Upgrades</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4 sm:pt-5 text-xs font-medium text-slate-800">
              <label className="inline-flex items-center gap-2 cursor-pointer min-h-[32px]">
                <input
                  type="checkbox"
                  checked={profile.hasChildren}
                  onChange={(e) => onUpdateProfile({ ...profile, hasChildren: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700"
                />
                <span>Children at home</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer min-h-[32px]">
                <input
                  type="checkbox"
                  checked={profile.hasOlderAdults}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, hasOlderAdults: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-700"
                />
                <span>Older adults</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer min-h-[32px]">
                <input
                  type="checkbox"
                  checked={profile.hasRespiratorySensitivity}
                  onChange={(e) =>
                    onUpdateProfile({
                      ...profile,
                      hasRespiratorySensitivity: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-teal-700"
                />
                <span>Respiratory sensitivity</span>
              </label>
            </div>
          </div>
        </section>
      )}

      {/* Question Composer & Suggested Prompts */}
      <section aria-labelledby="ask-assistant-heading" className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 id="ask-assistant-heading" className="text-base font-semibold text-slate-900">
          Ask ClearSkies AI
        </h2>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Suggested clean-air questions">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={submitting}
              onClick={() => void submitQuestion(q)}
              className="min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-teal-600 hover:bg-teal-50 hover:text-teal-900 disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleFormSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="assistant-question-input" className="sr-only">
            Ask a question about air quality, indoor air, or low-emission routines
          </label>
          <input
            id="assistant-question-input"
            type="text"
            maxLength={600}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Describe your family's schedule or ask how to reduce smog exposure today..."
            className="flex-1 min-h-[44px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Generating...' : 'Get Advice'}</span>
          </button>
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
          >
            <AlertCircle className="h-5 w-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">Unable to complete AI request</p>
              <p className="mt-0.5 text-xs text-red-800">{errorMsg}</p>
            </div>
          </div>
        )}
      </section>

      {/* Conversation History */}
      <section aria-labelledby="session-history-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="session-history-heading" className="text-base font-semibold text-slate-900">
            Session Guidance History ({messages.length})
          </h2>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearMessages}
              className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Clear Session
            </button>
          )}
        </div>

        {messages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <Bot className="mx-auto h-8 w-8 text-teal-700" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              No questions asked in this session yet
            </p>
            <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto">
              Select one of the suggested questions above or type your own household scenario to
              receive structured, evidence-conscious guidance.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg) => (
              <article
                key={msg.id}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
              >
                <div className="border-b border-slate-100 pb-3">
                  <p className="text-xs font-medium text-slate-500">
                    Asked at{' '}
                    <span className="font-mono tabular-nums">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {msg.response?.cached ? ' · Cached response' : ''}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">{msg.question}</h3>
                </div>

                {msg.response && (
                  <div className="space-y-5">
                    <div className="rounded-lg bg-teal-50/70 border border-teal-200 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-teal-900">
                          Personalized Summary
                        </span>
                        <SeverityIndicator severity={msg.response.pollutionLevel} />
                      </div>
                      <p className="text-sm text-slate-900 leading-relaxed">
                        {msg.response.summary}
                      </p>
                      <p className="text-xs text-slate-700">
                        <strong className="font-semibold">Guidance Distinction:</strong>{' '}
                        {msg.response.establishedGuidanceVsAiNote}
                      </p>
                    </div>

                    <div>
                      <h4 className="mb-2.5 text-sm font-semibold text-slate-900">
                        Primary Recommendations
                      </h4>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {msg.response.recommendations.map((rec, i) => (
                          <RecommendationCard key={`${rec.title}-${i}`} item={rec} />
                        ))}
                      </div>
                    </div>

                    {msg.response.indoorActions.length > 0 && (
                      <div>
                        <h4 className="mb-2.5 text-sm font-semibold text-slate-900">
                          Indoor Air Actions
                        </h4>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {msg.response.indoorActions.map((rec, i) => (
                            <RecommendationCard key={`${rec.title}-${i}`} item={rec} />
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.response.sustainableAlternatives.length > 0 && (
                      <div>
                        <h4 className="mb-2.5 text-sm font-semibold text-slate-900">
                          Sustainable Alternatives
                        </h4>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {msg.response.sustainableAlternatives.map((rec, i) => (
                            <RecommendationCard key={`${rec.title}-${i}`} item={rec} />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                      <div>
                        <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                          <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
                          <span>Safety Notes</span>
                        </h4>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-700 list-disc pl-4">
                          {msg.response.safetyNotes.map((note) => (
                            <li key={note}>{note}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                          <HelpCircle className="h-4 w-4 text-slate-600" aria-hidden="true" />
                          <span>Uncertainties &amp; Assumptions</span>
                        </h4>
                        <ul className="mt-1.5 space-y-1 text-xs text-slate-700 list-disc pl-4">
                          {msg.response.uncertainties.map((u) => (
                            <li key={u}>{u}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                      <span>
                        Generated with {msg.response.modelUsed}. Always prioritize official local
                        municipal health advisories.
                      </span>
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
