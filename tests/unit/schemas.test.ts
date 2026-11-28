import { describe, expect, it } from 'vitest';
import {
  AiAssistantRequestSchema,
  extractJsonObject,
  parseAndGuardAssistantResponse,
  sanitizePlainText,
} from '../../src/shared/schemas.ts';

describe('Input Sanitization & AI Response Guardrails', () => {
  it('sanitizes HTML brackets and control characters from user input', () => {
    const dirty = 'Hello <script>alert(1)</script>\u0000   world';
    expect(sanitizePlainText(dirty)).toBe('Hello scriptalert(1)/script world');
  });

  it('rejects assistant requests shorter than 3 characters', () => {
    const parsed = AiAssistantRequestSchema.safeParse({
      question: 'hi',
      profile: {
        cityId: 'new-delhi',
        householdSize: 3,
        hasChildren: true,
        hasOlderAdults: false,
        hasRespiratorySensitivity: false,
        commuteMode: 'petrol_car',
        commuteDistanceKm: 12,
        outdoorHabits: 'Morning walk',
        indoorSetup: 'no_purifier',
        budgetTier: 'budget_conscious',
        householdNotes: '',
      },
      airQuality: {
        cityName: 'New Delhi',
        country: 'India',
        usAqi: 240,
        pm25: 160,
        pm10: 220,
        severity: 'very_unhealthy',
        dataMode: 'demo',
      },
    });
    expect(parsed.success).toBe(false);
  });

  it('parses fenced JSON from Gemini and enforces authoritative severity & AQI safety warning', () => {
    const rawGeminiOutput = `\`\`\`json
    {
      "summary": "Keep family indoors and use metro transit.",
      "pollutionLevel": "good",
      "establishedGuidanceVsAiNote": "WHO/EPA advise staying indoors above AQI 200; transit schedule tips are AI-tailored.",
      "recommendations": [
        {
          "title": "Shift commute to metro",
          "action": "Take the metro instead of driving solo",
          "reason": "Lowers personal road-corridor exposure and street exhaust",
          "howToImplement": "Walk with a fitted N95 mask to the nearest station",
          "benefit": "Lower commuter particulate intake",
          "expectedImpact": "Estimated ~1.5 kg CO2e saved per day",
          "impactType": "estimated",
          "priority": "high"
        }
      ],
      "indoorActions": [],
      "sustainableAlternatives": [],
      "safetyNotes": ["Follow local municipal GRAP updates."],
      "uncertainties": ["Hourly wind shifts may alter afternoon dispersion."]
    }
    \`\`\``;

    const guarded = parseAndGuardAssistantResponse(
      rawGeminiOutput,
      'very_unhealthy',
      248,
      'gemini-4-hydrogen'
    );

    // Model attempted to return "good" — guardrail must enforce authoritative severity
    expect(guarded.pollutionLevel).toBe('very_unhealthy');
    expect(guarded.safetyNotes[0]).toContain('Outdoor vigorous exercise is unsafe');
  });

  it('throws cleanly on malformed non-JSON AI output', () => {
    expect(() => extractJsonObject('Sorry, I cannot output JSON right now.')).toThrow();
  });
});
