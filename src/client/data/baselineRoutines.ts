import type {
  AirQualityReading,
  DailyRoutinePlan,
  RoutinePeriodPlan,
  UserLifestyleProfile,
} from '../../shared/types.ts';

/**
 * Generates an evidence-aligned baseline daily routine strictly from local AQI
 * and household inputs. Used as the immediate deterministic schedule before or
 * alongside Gemini personalized planning.
 */
export function buildBaselineDailyRoutine(
  reading: AirQualityReading,
  profile: UserLifestyleProfile
): DailyRoutinePlan {
  const highSmog = reading.usAqi >= 151;
  const moderateSmog = reading.usAqi >= 101 && reading.usAqi < 151;
  const commuteLabel = profile.commuteMode.replace(/_/g, ' ');
  const hasSensitiveFamily =
    profile.hasChildren || profile.hasOlderAdults || profile.hasRespiratorySensitivity;

  const morningSafety: RoutinePeriodPlan['outdoorSafety'] = highSmog
    ? 'avoid_outdoor'
    : moderateSmog || hasSensitiveFamily
      ? 'limit_exertion'
      : 'safe_normal';

  const afternoonSafety: RoutinePeriodPlan['outdoorSafety'] =
    reading.usAqi >= 201 ? 'avoid_outdoor' : moderateSmog || highSmog ? 'limit_exertion' : 'safe_normal';

  const eveningSafety: RoutinePeriodPlan['outdoorSafety'] = highSmog
    ? 'avoid_outdoor'
    : moderateSmog
      ? 'limit_exertion'
      : 'safe_normal';

  const periods: RoutinePeriodPlan[] = [
    {
      period: 'morning',
      label: 'Morning',
      timeWindow: '06:00–11:30',
      outdoorSafety: morningSafety,
      commuteAdvice: highSmog
        ? `Check local AQI before departure. Replace ${commuteLabel} solo travel with metro/rail, bus, or carpooling where available, and wear a well-fitted N95/FFP2 mask on outdoor segments.`
        : `Your current ${commuteLabel} commute (${profile.commuteDistanceKm} km) is manageable; consider public transit or carpooling to cut peak-hour street emissions.`,
      exerciseAdvice: highSmog
        ? 'Avoid outdoor running, cycling, or school field drills during winter morning inversion peaks. Switch to indoor stretching or bodyweight routines.'
        : moderateSmog
          ? 'Keep outdoor morning exercise brief and away from major traffic arteries.'
          : 'Normal outdoor walking or light exercise is appropriate.',
      ventilationAndIndoor: highSmog
        ? 'Keep exterior windows closed during early morning smog traps; run HEPA filtration if available and use kitchen exhaust while preparing breakfast.'
        : 'Brief morning ventilation is acceptable; switch on kitchen exhaust fans when cooking.',
      energyAndLowEmissionAction:
        'Combine school and office drop-offs into a single trip or transit route; turn off water heaters immediately after morning use.',
      rationale:
        'Winter nocturnal inversions often trap cold air and fine particulates near ground level until late morning solar warming.',
      impactType: 'qualitative',
    },
    {
      period: 'afternoon',
      label: 'Afternoon',
      timeWindow: '11:30–16:30',
      outdoorSafety: afternoonSafety,
      commuteAdvice: highSmog
        ? 'Batch essential errands together or handle them remotely to avoid midday traffic exposure.'
        : 'Midday typically offers better atmospheric mixing if outdoor errands are required.',
      exerciseAdvice:
        reading.usAqi >= 201
          ? 'Keep physical activity indoors, especially for children and older adults.'
          : highSmog
            ? 'Limit outdoor time to short low-exertion walks; avoid vigorous sports.'
            : 'Midday is the safest window for outdoor activity if local AQI has dipped.',
      ventilationAndIndoor:
        reading.usAqi >= 151
          ? 'Only crack windows briefly (10–15 minutes) if indoor CO2 feels stuffy and midday outdoor readings dip; otherwise rely on sealed rooms + filtration.'
          : 'Open opposite windows for 15–20 minutes during midday mixing to refresh indoor air.',
      energyAndLowEmissionAction:
        'Use natural daylight instead of artificial lighting and adjust thermostat setbacks by 1–2°C while rooms receive afternoon sun.',
      rationale:
        'Afternoon sunlight warms the surface boundary layer, which often temporarily reduces surface particulate concentrations compared with dawn and night.',
      impactType: 'qualitative',
    },
    {
      period: 'evening',
      label: 'Evening',
      timeWindow: '16:30–20:30',
      outdoorSafety: eveningSafety,
      commuteAdvice: highSmog
        ? 'Avoid unnecessary private vehicle trips during evening rush hour; keep vehicle cabin air on recirculation mode if driving in heavy traffic.'
        : 'Prefer metro, bus, or shared rides for evening return trips.',
      exerciseAdvice: highSmog
        ? 'Choose indoor exercise (yoga, stationary cycling, resistance bands) as surface cooling begins trapping exhaust again.'
        : 'Prefer quiet residential streets or indoor gyms if traffic congestion rises.',
      ventilationAndIndoor:
        'Close windows before dusk temperature drop; run exhaust hoods during dinner cooking and avoid lighting incense, candles, or indoor wood fires.',
      energyAndLowEmissionAction:
        'Batch-cook evening meals with lids on pots to shorten stove runtime and keep indoor moisture and combustion particulates lower.',
      rationale:
        'Sunset cooling rapidly re-establishes shallow inversion layers just as evening commuter traffic peaks.',
      impactType: 'qualitative',
    },
    {
      period: 'night',
      label: 'Night',
      timeWindow: '20:30–06:00',
      outdoorSafety: highSmog ? 'avoid_outdoor' : 'limit_exertion',
      commuteAdvice:
        'Avoid late-night outdoor walks near arterial roads or biomass burning areas.',
      exerciseAdvice:
        'Prioritize indoor rest and recovery; keep bedrooms dust-free using damp wiping.',
      ventilationAndIndoor:
        profile.indoorSetup === 'hepa_purifier'
          ? 'Run HEPA purifier continuously in sleeping rooms on quiet/medium mode with doors closed to maintain lower indoor PM2.5 overnight.'
          : 'Seal bedroom window gaps with draft stoppers or rolled damp towels during severe smog nights, and avoid burning mosquito coils or incense.',
      energyAndLowEmissionAction:
        'Power down standby electronics, unplug idle chargers, and use layered bedding rather than overheating rooms overnight.',
      rationale:
        'Overnight calm winds and cold temperatures concentrate particulate pollution near ground level; clean bedroom air protects 7–8 hours of respiratory recovery.',
      impactType: 'qualitative',
    },
  ];

  return {
    cityName: reading.cityName,
    aqiAtGeneration: reading.usAqi,
    severity: reading.severity,
    summary: `Baseline winter-smog daily routine for ${reading.cityName} (AQI ${reading.usAqi} · ${reading.categoryLabel}), structured around established public health and low-emission practices.`,
    periods,
    safetyDisclaimer:
      'This baseline schedule reflects established EPA/WHO/CPCB guidance and is not medical advice. Always follow local municipal health advisories.',
    uncertainties: [
      'Hourly micro-climate variations near busy roads can exceed city-wide averages.',
      'Indoor PM2.5 infiltration varies substantially with building envelope tightness and filtration.',
    ],
    generatedAt: new Date().toISOString(),
    sourceType: 'baseline',
  };
}
