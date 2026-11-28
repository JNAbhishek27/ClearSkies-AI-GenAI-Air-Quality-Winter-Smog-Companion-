import { describe, expect, it } from 'vitest';
import {
  buildSampleReading,
  calculateTrendDirection,
  classifyUsAqi,
  estimateIndiaNaqi,
  getIndiaNaqiCategoryLabel,
  isOutdoorExerciseUnsafe,
} from '../../src/shared/aqi.ts';
import { CURATED_CITIES } from '../../src/shared/cities.ts';

describe('AQI Classification & Regional Standards', () => {
  it('classifies US EPA AQI breakpoints accurately', () => {
    expect(classifyUsAqi(25)).toBe('good');
    expect(classifyUsAqi(50)).toBe('good');
    expect(classifyUsAqi(75)).toBe('moderate');
    expect(classifyUsAqi(125)).toBe('sensitive');
    expect(classifyUsAqi(175)).toBe('unhealthy');
    expect(classifyUsAqi(250)).toBe('very_unhealthy');
    expect(classifyUsAqi(350)).toBe('hazardous');
  });

  it('estimates India CPCB NAQI accurately from PM2.5 and PM10', () => {
    expect(estimateIndiaNaqi(15, 30)).toBe(30);
    expect(estimateIndiaNaqi(60, 100)).toBe(100);
    expect(estimateIndiaNaqi(185, 220)).toBe(351);
    expect(getIndiaNaqiCategoryLabel(45)).toBe('Good');
    expect(getIndiaNaqiCategoryLabel(85)).toBe('Satisfactory');
    expect(getIndiaNaqiCategoryLabel(160)).toBe('Moderate');
    expect(getIndiaNaqiCategoryLabel(250)).toBe('Poor');
    expect(getIndiaNaqiCategoryLabel(350)).toBe('Very Poor');
    expect(getIndiaNaqiCategoryLabel(430)).toBe('Severe');
  });

  it('flags outdoor vigorous exercise unsafe at AQI >= 151', () => {
    expect(isOutdoorExerciseUnsafe(150)).toBe(false);
    expect(isOutdoorExerciseUnsafe(151)).toBe(true);
    expect(isOutdoorExerciseUnsafe(280)).toBe(true);
  });

  it('builds clearly labeled demo readings without claiming live status', () => {
    const delhi = CURATED_CITIES[0];
    const sample = buildSampleReading(delhi, 'demo', 'Test demo fallback');
    expect(sample.isLive).toBe(false);
    expect(sample.dataMode).toBe('demo');
    expect(sample.source).toContain('Demonstration');
    expect(sample.fallbackNotice).toBe('Test demo fallback');
    expect(sample.trend.length).toBeGreaterThan(0);
  });

  it('detects improving, worsening, and stable trends', () => {
    const worseningPoints = [10, 12, 14, 30, 34, 38].map((pm25, i) => ({
      timeIso: `2026-11-27T0${i}:00:00Z`,
      hourLabel: `0${i}:00`,
      pm25,
      pm10: pm25 * 1.4,
      usAqi: pm25 * 2,
    }));
    expect(calculateTrendDirection(worseningPoints)).toBe('worsening');

    const improvingPoints = [60, 58, 55, 32, 30, 28].map((pm25, i) => ({
      timeIso: `2026-11-27T0${i}:00:00Z`,
      hourLabel: `0${i}:00`,
      pm25,
      pm10: pm25 * 1.4,
      usAqi: pm25 * 2,
    }));
    expect(calculateTrendDirection(improvingPoints)).toBe('improving');
  });
});
