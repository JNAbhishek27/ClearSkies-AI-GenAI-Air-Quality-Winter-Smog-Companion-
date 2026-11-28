import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApiApp } from '../../src/server/app.ts';
import { clearAirQualityCache } from '../../src/server/services/airQualityService.ts';
import { clearGeminiCaches } from '../../src/server/services/geminiService.ts';

describe('ClearSkies AI Backend API Integration Tests', () => {
  const originalFetch = global.fetch;
  const originalGeminiKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    clearAirQualityCache();
    clearGeminiCaches();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalGeminiKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalGeminiKey;
    }
    vi.restoreAllMocks();
  });

  it('GET /api/health returns service readiness without exposing secrets', async () => {
    delete process.env.GEMINI_API_KEY;
    const app = createApiApp();
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.services.geminiConfigured).toBe(false);
  });

  it('GET /api/air-quality returns live Open-Meteo data when upstream succeeds', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          time: '2026-11-27T12:00',
          pm2_5: 88.4,
          pm10: 132.1,
          us_aqi: 168,
        },
        hourly: {
          time: ['2026-11-27T10:00', '2026-11-27T11:00', '2026-11-27T12:00'],
          pm2_5: [82.0, 85.2, 88.4],
          pm10: [120.0, 126.0, 132.1],
          us_aqi: [164, 166, 168],
        },
      }),
    }) as unknown as typeof fetch;

    const app = createApiApp();
    const res = await request(app).get('/api/air-quality?cityId=new-delhi');

    expect(res.status).toBe(200);
    expect(res.body.isLive).toBe(true);
    expect(res.body.dataMode).toBe('live');
    expect(res.body.usAqi).toBe(168);
    expect(res.body.pm25).toBe(88.4);
    expect(res.body.severity).toBe('unhealthy');
  });

  it('GET /api/air-quality falls back transparently to demo mode when Open-Meteo fails', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network timeout')) as unknown as typeof fetch;

    const app = createApiApp();
    const res = await request(app).get('/api/air-quality?cityId=new-delhi');

    expect(res.status).toBe(200);
    expect(res.body.isLive).toBe(false);
    expect(res.body.dataMode).toBe('demo');
    expect(res.body.source).toContain('Demonstration');
    expect(res.body.fallbackNotice).toContain('unreachable');
  });

  it('GET /api/air-quality validates invalid coordinates and unknown cities', async () => {
    const app = createApiApp();

    const badCoords = await request(app).get('/api/air-quality?lat=999&lon=77');
    expect(badCoords.status).toBe(400);

    const unknownCity = await request(app).get('/api/air-quality?cityId=atlantis');
    expect(unknownCity.status).toBe(404);
  });

  it('POST /api/ai/assistant returns 503 with safe message when GEMINI_API_KEY is missing', async () => {
    delete process.env.GEMINI_API_KEY;
    const app = createApiApp();

    const res = await request(app)
      .post('/api/ai/assistant')
      .send({
        question: 'How should my family plan tomorrow during severe smog?',
        profile: {
          cityId: 'new-delhi',
          householdSize: 4,
          hasChildren: true,
          hasOlderAdults: false,
          hasRespiratorySensitivity: false,
          commuteMode: 'petrol_car',
          commuteDistanceKm: 15,
          outdoorHabits: 'Morning walk',
          indoorSetup: 'no_purifier',
          budgetTier: 'budget_conscious',
          householdNotes: '',
        },
        airQuality: {
          cityName: 'New Delhi',
          country: 'India',
          usAqi: 268,
          pm25: 192,
          pm10: 274,
          severity: 'very_unhealthy',
          dataMode: 'demo',
        },
      });

    expect(res.status).toBe(503);
    expect(res.body.code).toBe('GEMINI_KEY_MISSING');
    expect(res.body.error).toContain('Settings > Secrets');
  });

  it('POST /api/ai/assistant rejects invalid request bodies with 400', async () => {
    const app = createApiApp();
    const res = await request(app).post('/api/ai/assistant').send({ question: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/ai/routine rejects invalid payloads with 400 and handles missing key with 503', async () => {
    delete process.env.GEMINI_API_KEY;
    const app = createApiApp();

    const badRes = await request(app).post('/api/ai/routine').send({});
    expect(badRes.status).toBe(400);

    const noKeyRes = await request(app)
      .post('/api/ai/routine')
      .send({
        profile: {
          cityId: 'bengaluru',
          householdSize: 2,
          hasChildren: false,
          hasOlderAdults: false,
          hasRespiratorySensitivity: false,
          commuteMode: 'metro_rail',
          commuteDistanceKm: 10,
          outdoorHabits: 'Evening walk',
          indoorSetup: 'basic_ventilation',
          budgetTier: 'standard',
          householdNotes: '',
        },
        airQuality: {
          cityName: 'Bengaluru',
          country: 'India',
          usAqi: 84,
          pm25: 26.8,
          pm10: 54.2,
          severity: 'moderate',
          dataMode: 'demo',
        },
      });

    expect(noKeyRes.status).toBe(503);
    expect(noKeyRes.body.code).toBe('GEMINI_KEY_MISSING');
  });
});
