import express, { type NextFunction, type Request, type Response } from 'express';
import { CURATED_CITIES } from '../shared/cities.ts';
import {
  AiAssistantRequestSchema,
  AirQualityQuerySchema,
  GeocodeQuerySchema,
  RoutinePlannerRequestSchema,
} from '../shared/schemas.ts';
import {
  AirQualityServiceError,
  getAirQualityForLocation,
  searchCities,
} from './services/airQualityService.ts';
import {
  GeminiServiceError,
  generateAssistantAdvice,
  generateDailyRoutinePlan,
} from './services/geminiService.ts';

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const buckets = new Map<string, RateLimitBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || 'local';
    const now = Date.now();
    const existing = buckets.get(clientIp);

    if (!existing || now > existing.resetAt) {
      buckets.set(clientIp, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (existing.count >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests in a short period. Please wait a few moments and retry.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    existing.count += 1;
    next();
  };
}

export function createApiApp(): express.Express {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '64kb' }));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const aiRateLimiter = createRateLimiter(25, 60 * 1000);

  app.get('/api/health', (_req: Request, res: Response) => {
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== '' &&
        process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    );

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        geminiConfigured,
        airQualityProvider: 'Open-Meteo Air Quality API with labeled demo fallback',
      },
    });
  });

  app.get('/api/cities', (_req: Request, res: Response) => {
    res.json({
      cities: CURATED_CITIES.map((c) => ({
        id: c.id,
        name: c.name,
        country: c.country,
        regionLabel: c.regionLabel,
        latitude: c.latitude,
        longitude: c.longitude,
        winterSmogContext: c.winterSmogContext,
      })),
    });
  });

  app.get('/api/air-quality/geocode', async (req: Request, res: Response) => {
    const parsed = GeocodeQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please enter at least 2 valid characters for city search.',
        code: 'INVALID_QUERY',
      });
      return;
    }

    const result = await searchCities(parsed.data.q);
    res.json(result);
  });

  app.get('/api/air-quality', async (req: Request, res: Response) => {
    const parsed = AirQualityQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid location query parameters.',
        code: 'INVALID_LOCATION_QUERY',
      });
      return;
    }

    try {
      const reading = await getAirQualityForLocation({
        cityId: parsed.data.cityId,
        lat: parsed.data.lat,
        lon: parsed.data.lon,
        cityName: parsed.data.cityName,
        country: parsed.data.country,
        preferDemo: parsed.data.mode === 'demo',
      });
      res.json(reading);
    } catch (err) {
      if (err instanceof AirQualityServiceError) {
        res.status(err.statusCode).json({ error: err.message, code: 'AIR_QUALITY_ERROR' });
        return;
      }
      res.status(500).json({
        error: 'Unable to retrieve air quality readings right now.',
        code: 'AIR_QUALITY_INTERNAL_ERROR',
      });
    }
  });

  app.post('/api/ai/assistant', aiRateLimiter, async (req: Request, res: Response) => {
    const parsed = AiAssistantRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid assistant request payload.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    try {
      const advice = await generateAssistantAdvice(parsed.data);
      res.json(advice);
    } catch (err) {
      if (err instanceof GeminiServiceError) {
        res.status(err.statusCode).json({ error: err.message, code: err.code });
        return;
      }
      res.status(500).json({
        error: 'Unable to generate AI recommendations right now. Please try again.',
        code: 'AI_INTERNAL_ERROR',
      });
    }
  });

  app.post('/api/ai/routine', aiRateLimiter, async (req: Request, res: Response) => {
    const parsed = RoutinePlannerRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid daily routine planner request payload.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    try {
      const plan = await generateDailyRoutinePlan(parsed.data);
      res.json(plan);
    } catch (err) {
      if (err instanceof GeminiServiceError) {
        res.status(err.statusCode).json({ error: err.message, code: err.code });
        return;
      }
      res.status(500).json({
        error: 'Unable to generate daily routine right now. Please try again.',
        code: 'AI_INTERNAL_ERROR',
      });
    }
  });

  // Safe JSON fallback error handler (never leaks stack traces)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: 'Malformed JSON request body.', code: 'MALFORMED_JSON' });
      return;
    }
    res.status(500).json({ error: 'Internal server error.', code: 'INTERNAL_ERROR' });
  });

  return app;
}
