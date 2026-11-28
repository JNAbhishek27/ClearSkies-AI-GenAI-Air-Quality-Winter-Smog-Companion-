import crypto from 'node:crypto';
import { GoogleGenAI, Type } from '@google/genai';
import {
  parseAndGuardAssistantResponse,
  parseAndGuardRoutinePlan,
} from '../../shared/schemas.ts';
import type {
  AiAssistantResponse,
  AqiSeverityLevel,
  DailyRoutinePlan,
  UserLifestyleProfile,
} from '../../shared/types.ts';
import { TtlCache } from '../utils/cache.ts';

const GEMINI_MODEL = 'gemini-4-hydrogen';

const assistantCache = new TtlCache<AiAssistantResponse>(15 * 60 * 1000, 120);
const routineCache = new TtlCache<DailyRoutinePlan>(20 * 60 * 1000, 80);

export class GeminiServiceError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode = 500, code = 'GEMINI_ERROR') {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface AirQualityPromptContext {
  cityName: string;
  country: string;
  usAqi: number;
  pm25: number;
  pm10: number;
  severity: AqiSeverityLevel;
  dataMode: 'live' | 'demo';
}

const SYSTEM_INSTRUCTION = `You are ClearSkies AI, an evidence-conscious environmental health and winter smog companion for families and communities.

Strict guidance rules:
1. Tailor advice specifically to the supplied city, current AQI/PM2.5/PM10 values, household composition (children, older adults, respiratory sensitivities), commute mode, indoor purifier setup, and budget tier.
2. Distinguish clearly between established public health guidance (WHO, US EPA, India CPCB/NAQI) and AI-generated practical suggestions.
3. Never invent specific numeric emission reductions or fabricated health statistics. Mark impactType accurately as "measured", "estimated", or "qualitative".
4. Never claim that ordinary houseplants meaningfully remove severe indoor PM2.5 pollution.
5. Never recommend ozone generators or unsafe DIY air-cleaning methods.
6. Never recommend outdoor exercise, jogging, or prolonged outdoor exertion when AQI >= 151 (Unhealthy, Very Unhealthy, or Hazardous).
7. Avoid medical diagnoses or unsupported medical claims; encourage consulting qualified clinicians for respiratory symptoms and following official municipal health advisories.
8. Include practical, budget-conscious options (e.g., wet mopping, kitchen exhaust, window timing, public transit, carpooling) alongside filtration options.
9. Disclose uncertainties honestly (e.g., hourly variability, indoor-to-outdoor infiltration differences, regional grid differences).
10. Keep all fields concise, clear, and actionable.`;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError(
      'AI assistant is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      503,
      'GEMINI_KEY_MISSING'
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function hashPayload(value: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 24);
}

async function generateWithRetry(
  client: GoogleGenAI,
  contents: string,
  responseSchema: Record<string, unknown>,
  retries = 1
): Promise<string> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await client.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });

      const text = response.text;
      if (!text || !text.trim()) {
        throw new Error('Empty response received from Gemini model');
      }
      return text;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('403') ||
        msg.includes('400')
      ) {
        throw new GeminiServiceError(
          'Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
          503,
          'GEMINI_AUTH_ERROR'
        );
      }
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        throw new GeminiServiceError(
          'AI request quota reached temporarily. Please wait a moment and try again.',
          429,
          'GEMINI_RATE_LIMIT'
        );
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
      }
    }
  }

  throw new GeminiServiceError(
    lastError instanceof Error
      ? `AI service is temporarily unavailable: ${lastError.message}`
      : 'AI service is temporarily unavailable.',
    502,
    'GEMINI_UPSTREAM_ERROR'
  );
}

const RECOMMENDATION_ITEM_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    action: { type: Type.STRING },
    reason: { type: Type.STRING },
    howToImplement: { type: Type.STRING },
    benefit: { type: Type.STRING },
    expectedImpact: { type: Type.STRING },
    impactType: { type: Type.STRING, enum: ['measured', 'estimated', 'qualitative'] },
    priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
  },
  required: [
    'title',
    'action',
    'reason',
    'howToImplement',
    'benefit',
    'expectedImpact',
    'impactType',
    'priority',
  ],
};

const ASSISTANT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    pollutionLevel: {
      type: Type.STRING,
      enum: ['good', 'moderate', 'sensitive', 'unhealthy', 'very_unhealthy', 'hazardous'],
    },
    establishedGuidanceVsAiNote: { type: Type.STRING },
    recommendations: {
      type: Type.ARRAY,
      items: RECOMMENDATION_ITEM_SCHEMA,
    },
    indoorActions: {
      type: Type.ARRAY,
      items: RECOMMENDATION_ITEM_SCHEMA,
    },
    sustainableAlternatives: {
      type: Type.ARRAY,
      items: RECOMMENDATION_ITEM_SCHEMA,
    },
    safetyNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    uncertainties: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'summary',
    'pollutionLevel',
    'establishedGuidanceVsAiNote',
    'recommendations',
    'indoorActions',
    'sustainableAlternatives',
    'safetyNotes',
    'uncertainties',
  ],
};

const ROUTINE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    periods: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          period: { type: Type.STRING, enum: ['morning', 'afternoon', 'evening', 'night'] },
          label: { type: Type.STRING },
          timeWindow: { type: Type.STRING },
          outdoorSafety: {
            type: Type.STRING,
            enum: ['safe_normal', 'limit_exertion', 'avoid_outdoor'],
          },
          commuteAdvice: { type: Type.STRING },
          exerciseAdvice: { type: Type.STRING },
          ventilationAndIndoor: { type: Type.STRING },
          energyAndLowEmissionAction: { type: Type.STRING },
          rationale: { type: Type.STRING },
          impactType: { type: Type.STRING, enum: ['measured', 'estimated', 'qualitative'] },
        },
        required: [
          'period',
          'label',
          'timeWindow',
          'outdoorSafety',
          'commuteAdvice',
          'exerciseAdvice',
          'ventilationAndIndoor',
          'energyAndLowEmissionAction',
          'rationale',
          'impactType',
        ],
      },
    },
    safetyDisclaimer: { type: Type.STRING },
    uncertainties: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['summary', 'periods', 'safetyDisclaimer', 'uncertainties'],
};

export function clearGeminiCaches(): void {
  assistantCache.clear();
  routineCache.clear();
}

export async function generateAssistantAdvice(input: {
  question: string;
  profile: UserLifestyleProfile;
  airQuality: AirQualityPromptContext;
  history?: Array<{ question: string; summary: string }>;
}): Promise<AiAssistantResponse> {
  const client = getGeminiClient();

  const cacheKey = hashPayload({
    q: input.question.toLowerCase(),
    city: input.airQuality.cityName,
    aqiBucket: Math.round(input.airQuality.usAqi / 10) * 10,
    severity: input.airQuality.severity,
    profile: input.profile,
    historyCount: input.history?.length ?? 0,
  });

  const cached = assistantCache.get(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  const prompt = JSON.stringify(
    {
      task: 'Answer the household clean-air and winter smog question with structured, evidence-conscious recommendations.',
      userQuestion: input.question,
      locationAirQuality: input.airQuality,
      householdProfile: {
        householdSize: input.profile.householdSize,
        hasChildren: input.profile.hasChildren,
        hasOlderAdults: input.profile.hasOlderAdults,
        hasRespiratorySensitivity: input.profile.hasRespiratorySensitivity,
        commuteMode: input.profile.commuteMode,
        commuteDistanceKm: input.profile.commuteDistanceKm,
        outdoorHabits: input.profile.outdoorHabits,
        indoorSetup: input.profile.indoorSetup,
        budgetTier: input.profile.budgetTier,
        householdNotes: input.profile.householdNotes,
      },
      recentSessionContext: input.history ?? [],
    },
    null,
    2
  );

  const rawText = await generateWithRetry(client, prompt, ASSISTANT_RESPONSE_SCHEMA);

  try {
    const validated = parseAndGuardAssistantResponse(
      rawText,
      input.airQuality.severity,
      input.airQuality.usAqi,
      GEMINI_MODEL,
      false
    );
    assistantCache.set(cacheKey, validated);
    return validated;
  } catch {
    throw new GeminiServiceError(
      'Received an incomplete response format from the AI model. Please try rephrasing or submitting again.',
      502,
      'GEMINI_INVALID_SCHEMA'
    );
  }
}

export async function generateDailyRoutinePlan(input: {
  profile: UserLifestyleProfile;
  airQuality: AirQualityPromptContext;
}): Promise<DailyRoutinePlan> {
  const client = getGeminiClient();

  const cacheKey = hashPayload({
    city: input.airQuality.cityName,
    aqiBucket: Math.round(input.airQuality.usAqi / 10) * 10,
    severity: input.airQuality.severity,
    profile: input.profile,
  });

  const cached = routineCache.get(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  const prompt = JSON.stringify(
    {
      task: 'Generate a personalized Morning, Afternoon, Evening, and Night daily routine plan adapted to local air quality and household profile.',
      requiredPeriods: [
        { period: 'morning', label: 'Morning', timeWindow: '06:00–11:30' },
        { period: 'afternoon', label: 'Afternoon', timeWindow: '11:30–16:30' },
        { period: 'evening', label: 'Evening', timeWindow: '16:30–20:30' },
        { period: 'night', label: 'Night', timeWindow: '20:30–06:00' },
      ],
      locationAirQuality: input.airQuality,
      householdProfile: {
        householdSize: input.profile.householdSize,
        hasChildren: input.profile.hasChildren,
        hasOlderAdults: input.profile.hasOlderAdults,
        hasRespiratorySensitivity: input.profile.hasRespiratorySensitivity,
        commuteMode: input.profile.commuteMode,
        commuteDistanceKm: input.profile.commuteDistanceKm,
        outdoorHabits: input.profile.outdoorHabits,
        indoorSetup: input.profile.indoorSetup,
        budgetTier: input.profile.budgetTier,
      },
    },
    null,
    2
  );

  const rawText = await generateWithRetry(client, prompt, ROUTINE_RESPONSE_SCHEMA);

  try {
    const validated = parseAndGuardRoutinePlan(
      rawText,
      input.airQuality.cityName,
      input.airQuality.usAqi,
      input.airQuality.severity,
      false
    );
    routineCache.set(cacheKey, validated);
    return validated;
  } catch {
    throw new GeminiServiceError(
      'Could not validate the generated routine format. Please try again.',
      502,
      'GEMINI_INVALID_SCHEMA'
    );
  }
}
