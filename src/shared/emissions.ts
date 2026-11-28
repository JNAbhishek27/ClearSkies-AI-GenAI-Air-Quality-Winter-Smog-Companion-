import type {
  CommuteMode,
  EmissionFactorInfo,
  HouseholdActionFactor,
  ImpactCalculatorInput,
  ImpactCalculatorResult,
} from './types.ts';

/**
 * Documented transport emission factors (kg CO2e per passenger-kilometer).
 * Derived from UK DEFRA 2024 Conversion Factors, IEA Transport Statistics, and
 * India Central Electricity Authority (CEA) grid intensity context.
 * Values are representative averages; actual per-trip emissions vary by vehicle
 * age, occupancy, fuel blend, traffic congestion, and local electricity grid mix.
 */
export const EMISSION_FACTORS: Record<CommuteMode, EmissionFactorInfo> = {
  suv_petrol: {
    mode: 'suv_petrol',
    label: 'Large Petrol SUV (Solo)',
    kgCo2ePerPassengerKm: 0.21,
    sourceCitation: 'DEFRA 2024 average large petrol passenger vehicle (single occupancy)',
    notes: 'High fuel consumption in stop-and-go urban winter traffic.',
  },
  petrol_car: {
    mode: 'petrol_car',
    label: 'Medium Petrol Car (Solo)',
    kgCo2ePerPassengerKm: 0.17,
    sourceCitation: 'DEFRA 2024 average medium petrol car (single occupancy)',
    notes: 'Representative urban petrol sedan/hatchback.',
  },
  diesel_car: {
    mode: 'diesel_car',
    label: 'Medium Diesel Car (Solo)',
    kgCo2ePerPassengerKm: 0.168,
    sourceCitation: 'DEFRA 2024 average medium diesel car (single occupancy)',
    notes: 'Similar CO2e per km to petrol, with higher NOx and tailpipe PM risk in older vehicles.',
  },
  two_wheeler: {
    mode: 'two_wheeler',
    label: 'Petrol Scooter / Motorcycle',
    kgCo2ePerPassengerKm: 0.083,
    sourceCitation: 'DEFRA 2024 average petrol motorcycle/scooter',
    notes: 'Lower CO2e than cars, though rider faces high direct roadway PM2.5 exposure.',
  },
  carpool: {
    mode: 'carpool',
    label: 'Carpool (3 Passengers in Petrol Car)',
    kgCo2ePerPassengerKm: 0.057,
    sourceCitation: 'Medium petrol car factor (0.17 kg/km) divided across 3 occupants',
    notes: 'Immediate reduction per person without requiring new infrastructure.',
  },
  electric_car: {
    mode: 'electric_car',
    label: 'Battery Electric Car (Grid-Charged)',
    kgCo2ePerPassengerKm: 0.068,
    sourceCitation: 'Grid-intensity midpoint estimate (~0.15 kWh/km × 0.45 kg CO2e/kWh global/mixed grid)',
    notes: 'Zero tailpipe exhaust locally; lifecycle CO2e depends on regional electricity grid.',
  },
  bus: {
    mode: 'bus',
    label: 'City Public Bus',
    kgCo2ePerPassengerKm: 0.089,
    sourceCitation: 'DEFRA 2024 average local bus (per passenger-km)',
    notes: 'Significantly lower per-person road space and emissions than solo driving; electric buses are lower still.',
  },
  metro_rail: {
    mode: 'metro_rail',
    label: 'Urban Metro / Light Rail',
    kgCo2ePerPassengerKm: 0.035,
    sourceCitation: 'DEFRA / IEA urban electric rail per passenger-km average',
    notes: 'High passenger throughput and zero street-level tailpipe emissions.',
  },
  bicycle_walk: {
    mode: 'bicycle_walk',
    label: 'Walking or Cycling (Clean Air Days)',
    kgCo2ePerPassengerKm: 0.0,
    sourceCitation: 'Zero direct operational tailpipe emissions',
    notes: 'Best reserved for Good/Moderate AQI periods; avoid vigorous outdoor cycling during severe smog.',
  },
  remote: {
    mode: 'remote',
    label: 'Remote Work / Online Errand',
    kgCo2ePerPassengerKm: 0.0,
    sourceCitation: 'Avoided commute trip (excludes minor home energy delta)',
    notes: 'Eliminates commute emissions and keeps families out of peak traffic exposure.',
  },
};

export const HOUSEHOLD_ACTIONS: HouseholdActionFactor[] = [
  {
    id: 'thermostat_1c',
    label: 'Lower space-heating setpoint by 1–2°C & wear warm layers',
    description: 'Reduces winter heating electricity or gas demand without sacrificing comfort.',
    estimatedAnnualKgCo2e: 140,
    assumptions: 'Estimated ~5–8% space heating reduction for an average urban household over winter months.',
  },
  {
    id: 'seal_drafts',
    label: 'Seal window & door weather-stripping drafts',
    description: 'Keeps both winter smog infiltration and conditioned indoor heat from escaping.',
    estimatedAnnualKgCo2e: 110,
    assumptions: 'Estimated thermal loss reduction based on residential envelope weatherization averages.',
  },
  {
    id: 'led_standby',
    label: 'Eliminate phantom appliance standby loads & use LED lighting',
    description: 'Switch off idle set-top boxes, chargers, and decorative lighting overnight.',
    estimatedAnnualKgCo2e: 85,
    assumptions: 'Assumes ~120–150 kWh/year saved at ~0.6 kg CO2e/kWh mixed grid intensity.',
  },
  {
    id: 'no_wood_incense',
    label: 'Replace indoor incense, candles, or biomass burning with electric alternatives',
    description: 'Primarily cuts dangerous indoor PM2.5 spikes rather than grid CO2e.',
    estimatedAnnualKgCo2e: 25,
    assumptions: 'Modest CO2e estimate; major benefit is immediate indoor PM2.5 exposure reduction.',
  },
  {
    id: 'cold_wash',
    label: 'Use 30°C / cold-water laundry cycles & line-dry indoors/balcony',
    description: 'Cuts water-heating electricity demand in washing machines.',
    estimatedAnnualKgCo2e: 65,
    assumptions: 'Assumes ~3 washes/week shifting from heated to cold cycle (~110 kWh/year).',
  },
];

function roundTwo(val: number): number {
  return Math.round(val * 100) / 100;
}

export function calculateEnvironmentalImpact(input: ImpactCalculatorInput): ImpactCalculatorResult {
  const safeDistance = Math.max(0, Math.min(500, input.dailyCommuteDistanceKm));
  const safeDays = Math.max(0, Math.min(7, input.commuteDaysPerWeek));
  const safeAvoidedTrips = Math.max(0, Math.min(30, input.avoidedVehicleTripsPerWeek));
  const safeAvoidedKm = Math.max(0, Math.min(200, input.avgAvoidedTripKm));

  const currentFactor = EMISSION_FACTORS[input.currentMode].kgCo2ePerPassengerKm;
  const sustainableFactor = EMISSION_FACTORS[input.sustainableMode].kgCo2ePerPassengerKm;

  const deltaPerKm = currentFactor - sustainableFactor;
  const commuteWeeklyKg = safeDistance * safeDays * deltaPerKm;
  const avoidedTripsWeeklyKg = safeAvoidedTrips * safeAvoidedKm * currentFactor;

  const selectedHouseholdAnnualKg = HOUSEHOLD_ACTIONS.filter((a) =>
    input.selectedHouseholdActions.includes(a.id)
  ).reduce((sum, a) => sum + a.estimatedAnnualKgCo2e, 0);

  const householdWeeklyKg = selectedHouseholdAnnualKg / 52;
  const totalWeeklyKg = commuteWeeklyKg + avoidedTripsWeeklyKg + householdWeeklyKg;
  const totalDailyKg = totalWeeklyKg / 7;
  const totalMonthlyKg = totalWeeklyKg * 4.33;
  const totalAnnualKg = commuteWeeklyKg * 52 + avoidedTripsWeeklyKg * 52 + selectedHouseholdAnnualKg;

  const assumptions: string[] = [
    `Current mode (${EMISSION_FACTORS[input.currentMode].label}): ${currentFactor} kg CO2e/passenger-km (${EMISSION_FACTORS[input.currentMode].sourceCitation}).`,
    `Alternative mode (${EMISSION_FACTORS[input.sustainableMode].label}): ${sustainableFactor} kg CO2e/passenger-km (${EMISSION_FACTORS[input.sustainableMode].sourceCitation}).`,
    `Annual projections multiply weekly commute and avoided-trip reductions by 52 weeks.`,
    `These estimates track greenhouse gas (CO2e) reductions, which are distinct from direct local PM2.5 particulate concentration drops.`,
  ];

  return {
    dailyKgCo2eSaved: roundTwo(totalDailyKg),
    weeklyKgCo2eSaved: roundTwo(totalWeeklyKg),
    monthlyKgCo2eSaved: roundTwo(totalMonthlyKg),
    annualKgCo2eSaved: roundTwo(totalAnnualKg),
    commuteAnnualKgCo2eSaved: roundTwo(commuteWeeklyKg * 52),
    avoidedTripsAnnualKgCo2eSaved: roundTwo(avoidedTripsWeeklyKg * 52),
    householdAnnualKgCo2eSaved: roundTwo(selectedHouseholdAnnualKg),
    assumptions,
    isPositiveSavings: totalAnnualKg >= 0,
  };
}
