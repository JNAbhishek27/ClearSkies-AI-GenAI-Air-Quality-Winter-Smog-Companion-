import { z } from 'zod';
import type { AiAssistantResponse, AqiSeverityLevel, DailyRoutinePlan } from './types.ts';

/**
 * Strips HTML tags, control characters, and trims whitespace to protect against
 * injection/XSS payloads before processing or sending prompts to Gemini.
 */
export function sanitizePlainText(input: string, maxLength = 800): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export const CommuteModeSchema = z.enum([
  'petrol_car',
  'diesel_car',
  'suv_petrol',
  'two_wheeler',
  'electric_car',
  'carpool',
  'bus',
  'metro_rail',
  'bicycle_walk',
  'remote',
]);

export const IndoorSetupSchema = z.enum([
  'hepa_purifier',
  'hvac_merv',
  'basic_ventilation',
  'no_purifier',
]);

export const BudgetTierSchema = z.enum(['budget_conscious', 'standard', 'flexible']);

export const UserLifestyleProfileSchema = z.object({
  cityId: z.string().min(1).max(64),
  householdSize: z.number().int().min(1).max(20),
  hasChildren: z.boolean(),
  hasOlderAdults: z.boolean(),
  hasRespiratorySensitivity: z.boolean(),
  commuteMode: CommuteModeSchema,
  commuteDistanceKm: z.number().min(0).max(300),
  outdoorHabits: z.string().max(240).transform((s) => sanitizePlainText(s, 240)),
  indoorSetup: IndoorSetupSchema,
  budgetTier: BudgetTierSchema,
  householdNotes: z.string().max(400).transform((s) => sanitizePlainText(s, 400)),
});

export const AirQualityContextSchema = z.object({
  cityName: z.string().min(1).max(100).transform((s) => sanitizePlainText(s, 100)),
  country: z.string().min(1).max(100).transform((s) => sanitizePlainText(s, 100)),
  usAqi: z.number().min(0).max(500),
  pm25: z.number().min(0).max(1000),
  pm10: z.number().min(0).max(2000),
  severity: z.enum([
    'good',
    'moderate',
    'sensitive',
    'unhealthy',
    'very_unhealthy',
    'hazardous',
  ]),
  dataMode: z.enum(['live', 'demo']),
});

export const AiAssistantRequestSchema = z.object({
  question: z
    .string()
    .min(3, 'Please enter at least 3 characters for your question.')
    .max(600, 'Question must be 600 characters or fewer.')
    .transform((s) => sanitizePlainText(s, 600)),
  profile: UserLifestyleProfileSchema,
  airQuality: AirQualityContextSchema,
  history: z
    .array(
      z.object({
        question: z.string().max(400).transform((s) => sanitizePlainText(s, 400)),
        summary: z.string().max(400).transform((s) => sanitizePlainText(s, 400)),
      })
    )
    .max(4)
    .optional(),
});

export const RoutinePlannerRequestSchema = z.object({
  profile: UserLifestyleProfileSchema,
  airQuality: AirQualityContextSchema,
});

export const AirQualityQuerySchema = z.object({
  cityId: z.string().max(64).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lon: z.coerce.number().min(-180).max(180).optional(),
  cityName: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  mode: z.enum(['live', 'demo']).optional(),
});

export const GeocodeQuerySchema = z.object({
  q: z
    .string()
    .min(2)
    .max(80)
    .transform((s) => sanitizePlainText(s, 80)),
});

const AiRecommendationItemSchema = z.object({
  title: z.string().min(1).max(160),
  action: z.string().min(1).max(320),
  reason: z.string().min(1).max(320),
  howToImplement: z.string().min(1).max(320),
  benefit: z.string().min(1).max(260),
  expectedImpact: z.string().min(1).max(220),
  impactType: z.enum(['measured', 'estimated', 'qualitative']),
  priority: z.enum(['high', 'medium', 'low']),
});

export const GeminiAssistantJsonSchema = z.object({
  summary: z.string().min(1).max(600),
  pollutionLevel: z.enum([
    'good',
    'moderate',
    'sensitive',
    'unhealthy',
    'very_unhealthy',
    'hazardous',
  ]),
  establishedGuidanceVsAiNote: z.string().min(1).max(400),
  recommendations: z.array(AiRecommendationItemSchema).min(1).max(6),
  indoorActions: z.array(AiRecommendationItemSchema).max(5),
  sustainableAlternatives: z.array(AiRecommendationItemSchema).max(5),
  safetyNotes: z.array(z.string().max(260)).max(6),
  uncertainties: z.array(z.string().max(260)).max(6),
});

export const GeminiRoutineJsonSchema = z.object({
  summary: z.string().min(1).max(500),
  periods: z
    .array(
      z.object({
        period: z.enum(['morning', 'afternoon', 'evening', 'night']),
        label: z.string().min(1).max(40),
        timeWindow: z.string().min(1).max(40),
        outdoorSafety: z.enum(['safe_normal', 'limit_exertion', 'avoid_outdoor']),
        commuteAdvice: z.string().min(1).max(300),
        exerciseAdvice: z.string().min(1).max(300),
        ventilationAndIndoor: z.string().min(1).max(300),
        energyAndLowEmissionAction: z.string().min(1).max(300),
        rationale: z.string().min(1).max(300),
        impactType: z.enum(['measured', 'estimated', 'qualitative']),
      })
    )
    .length(4),
  safetyDisclaimer: z.string().min(1).max(350),
  uncertainties: z.array(z.string().max(260)).max(5),
});

/**
 * Extracts and parses JSON from Gemini output even if wrapped in markdown fences.
 */
export function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Malformed JSON returned by AI model');
  }
}

/**
 * Enforces authoritative AQI severity and safety guardrails on parsed AI assistant output
 * so the model can never downgrade severe smog or endorse hazardous outdoor activity.
 */
export function parseAndGuardAssistantResponse(
  rawText: string,
  authoritativeSeverity: AqiSeverityLevel,
  authoritativeAqi: number,
  modelUsed: string,
  cached = false
): AiAssistantResponse {
  const parsedJson = extractJsonObject(rawText);
  const validated = GeminiAssistantJsonSchema.parse(parsedJson);

  const safetyNotes = [...validated.safetyNotes];
  if (authoritativeAqi >= 151) {
    const mandatoryWarning =
      'Authoritative AQI Alert: Outdoor vigorous exercise is unsafe at current pollution levels (AQI >= 151). Move activity indoors and follow local official health advisories.';
    if (!safetyNotes.some((n) => n.toLowerCase().includes('unsafe') || n.toLowerCase().includes('indoors'))) {
      safetyNotes.unshift(mandatoryWarning);
    }
  }

  return {
    ...validated,
    pollutionLevel: authoritativeSeverity,
    safetyNotes: safetyNotes.slice(0, 6),
    generatedAt: new Date().toISOString(),
    modelUsed,
    cached,
  };
}

export function parseAndGuardRoutinePlan(
  rawText: string,
  cityName: string,
  authoritativeAqi: number,
  authoritativeSeverity: AqiSeverityLevel,
  cached = false
): DailyRoutinePlan {
  const parsedJson = extractJsonObject(rawText);
  const validated = GeminiRoutineJsonSchema.parse(parsedJson);

  const enforcedPeriods = validated.periods.map((p) => ({
    ...p,
    outdoorSafety:
      authoritativeAqi >= 201
        ? ('avoid_outdoor' as const)
        : authoritativeAqi >= 101 && p.outdoorSafety === 'safe_normal'
          ? ('limit_exertion' as const)
          : p.outdoorSafety,
  }));

  return {
    cityName,
    aqiAtGeneration: authoritativeAqi,
    severity: authoritativeSeverity,
    summary: validated.summary,
    periods: enforcedPeriods,
    safetyDisclaimer: validated.safetyDisclaimer,
    uncertainties: validated.uncertainties,
    generatedAt: new Date().toISOString(),
    sourceType: 'ai',
    cached,
  };
}
