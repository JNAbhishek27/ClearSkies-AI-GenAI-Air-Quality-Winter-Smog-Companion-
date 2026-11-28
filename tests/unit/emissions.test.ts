import { describe, expect, it } from 'vitest';
import { calculateEnvironmentalImpact } from '../../src/shared/emissions.ts';

describe('Environmental Impact Calculator', () => {
  it('calculates daily, weekly, monthly, and annual CO2e savings accurately', () => {
    const result = calculateEnvironmentalImpact({
      dailyCommuteDistanceKm: 20,
      currentMode: 'petrol_car', // 0.17 kg/km
      sustainableMode: 'metro_rail', // 0.035 kg/km -> delta = 0.135 kg/km
      commuteDaysPerWeek: 5, // 20 * 5 * 0.135 = 13.5 kg/wk
      avoidedVehicleTripsPerWeek: 2,
      avgAvoidedTripKm: 10, // 2 * 10 * 0.17 = 3.4 kg/wk
      selectedHouseholdActions: ['thermostat_1c'], // 140 kg/yr -> 2.6923 kg/wk
    });

    // Annual: (13.5 * 52) + (3.4 * 52) + 140 = 702 + 176.8 + 140 = 1018.8
    expect(result.commuteAnnualKgCo2eSaved).toBe(702);
    expect(result.avoidedTripsAnnualKgCo2eSaved).toBe(176.8);
    expect(result.householdAnnualKgCo2eSaved).toBe(140);
    expect(result.annualKgCo2eSaved).toBe(1018.8);
    expect(result.weeklyKgCo2eSaved).toBeCloseTo(19.59, 1);
    expect(result.dailyKgCo2eSaved).toBeCloseTo(2.8, 1);
    expect(result.monthlyKgCo2eSaved).toBeGreaterThan(result.weeklyKgCo2eSaved);
    expect(result.isPositiveSavings).toBe(true);
    expect(result.assumptions.some((a) => a.includes('CO2e'))).toBe(true);
  });

  it('handles zero commute distance and empty household actions gracefully', () => {
    const result = calculateEnvironmentalImpact({
      dailyCommuteDistanceKm: 0,
      currentMode: 'petrol_car',
      sustainableMode: 'bus',
      commuteDaysPerWeek: 0,
      avoidedVehicleTripsPerWeek: 0,
      avgAvoidedTripKm: 0,
      selectedHouseholdActions: [],
    });

    expect(result.dailyKgCo2eSaved).toBe(0);
    expect(result.weeklyKgCo2eSaved).toBe(0);
    expect(result.monthlyKgCo2eSaved).toBe(0);
    expect(result.annualKgCo2eSaved).toBe(0);
  });

  it('detects negative savings if switching to a higher-emission mode', () => {
    const result = calculateEnvironmentalImpact({
      dailyCommuteDistanceKm: 10,
      currentMode: 'metro_rail',
      sustainableMode: 'suv_petrol',
      commuteDaysPerWeek: 5,
      avoidedVehicleTripsPerWeek: 0,
      avgAvoidedTripKm: 0,
      selectedHouseholdActions: [],
    });

    expect(result.annualKgCo2eSaved).toBeLessThan(0);
    expect(result.isPositiveSavings).toBe(false);
  });
});
