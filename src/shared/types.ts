export type NavigationSection =
  | 'dashboard'
  | 'assistant'
  | 'planner'
  | 'indoor'
  | 'alternatives'
  | 'calculator'
  | 'family'
  | 'community'
  | 'settings';

export type AqiStandard = 'US_EPA' | 'INDIA_NAQI';

export type AqiSeverityLevel =
  | 'good'
  | 'moderate'
  | 'sensitive'
  | 'unhealthy'
  | 'very_unhealthy'
  | 'hazardous';

export type DataMode = 'live' | 'demo';

export type ImpactType = 'measured' | 'estimated' | 'qualitative';

export type RecommendationPriority = 'high' | 'medium' | 'low';

export interface CityOption {
  id: string;
  name: string;
  country: string;
  regionLabel: string;
  latitude: number;
  longitude: number;
  timezone: string;
  winterSmogContext: string;
  sampleBaseline: {
    usAqi: number;
    pm25: number;
    pm10: number;
    hourlyPm25: number[];
    hourlyUsAqi: number[];
  };
}

export interface AirQualityTrendPoint {
  timeIso: string;
  hourLabel: string;
  usAqi: number;
  pm25: number;
  pm10: number;
}

export interface AirQualityReading {
  cityId: string;
  cityName: string;
  country: string;
  latitude: number;
  longitude: number;
  usAqi: number;
  indiaNaqiEstimate: number;
  pm25: number;
  pm10: number;
  dominantPollutant: 'PM2.5' | 'PM10';
  severity: AqiSeverityLevel;
  categoryLabel: string;
  indiaCategoryLabel: string;
  trendDirection: 'improving' | 'worsening' | 'stable';
  trend: AirQualityTrendPoint[];
  healthGuidance: string;
  outdoorActivityGuidance: string;
  precautions: string[];
  dataMode: DataMode;
  isLive: boolean;
  source: string;
  lastUpdated: string;
  fallbackNotice?: string;
}

export type CommuteMode =
  | 'petrol_car'
  | 'diesel_car'
  | 'suv_petrol'
  | 'two_wheeler'
  | 'electric_car'
  | 'carpool'
  | 'bus'
  | 'metro_rail'
  | 'bicycle_walk'
  | 'remote';

export type IndoorSetup = 'hepa_purifier' | 'hvac_merv' | 'basic_ventilation' | 'no_purifier';

export type BudgetTier = 'budget_conscious' | 'standard' | 'flexible';

export interface UserLifestyleProfile {
  cityId: string;
  householdSize: number;
  hasChildren: boolean;
  hasOlderAdults: boolean;
  hasRespiratorySensitivity: boolean;
  commuteMode: CommuteMode;
  commuteDistanceKm: number;
  outdoorHabits: string;
  indoorSetup: IndoorSetup;
  budgetTier: BudgetTier;
  householdNotes: string;
}

export interface AiRecommendationItem {
  title: string;
  action: string;
  reason: string;
  howToImplement: string;
  benefit: string;
  expectedImpact: string;
  impactType: ImpactType;
  priority: RecommendationPriority;
}

export interface AiAssistantResponse {
  summary: string;
  pollutionLevel: AqiSeverityLevel;
  establishedGuidanceVsAiNote: string;
  recommendations: AiRecommendationItem[];
  indoorActions: AiRecommendationItem[];
  sustainableAlternatives: AiRecommendationItem[];
  safetyNotes: string[];
  uncertainties: string[];
  generatedAt: string;
  modelUsed: string;
  cached: boolean;
}

export type RoutineTimeBlock = 'morning' | 'afternoon' | 'evening' | 'night';

export interface RoutinePeriodPlan {
  period: RoutineTimeBlock;
  label: string;
  timeWindow: string;
  outdoorSafety: 'safe_normal' | 'limit_exertion' | 'avoid_outdoor';
  commuteAdvice: string;
  exerciseAdvice: string;
  ventilationAndIndoor: string;
  energyAndLowEmissionAction: string;
  rationale: string;
  impactType: ImpactType;
}

export interface DailyRoutinePlan {
  cityName: string;
  aqiAtGeneration: number;
  severity: AqiSeverityLevel;
  summary: string;
  periods: RoutinePeriodPlan[];
  safetyDisclaimer: string;
  uncertainties: string[];
  generatedAt: string;
  sourceType: 'ai' | 'baseline';
  cached?: boolean;
}

export interface EmissionFactorInfo {
  mode: CommuteMode;
  label: string;
  kgCo2ePerPassengerKm: number;
  sourceCitation: string;
  notes: string;
}

export interface HouseholdActionFactor {
  id: string;
  label: string;
  description: string;
  estimatedAnnualKgCo2e: number;
  assumptions: string;
}

export interface ImpactCalculatorInput {
  dailyCommuteDistanceKm: number;
  currentMode: CommuteMode;
  sustainableMode: CommuteMode;
  commuteDaysPerWeek: number;
  avoidedVehicleTripsPerWeek: number;
  avgAvoidedTripKm: number;
  selectedHouseholdActions: string[];
}

export interface ImpactCalculatorResult {
  dailyKgCo2eSaved: number;
  weeklyKgCo2eSaved: number;
  monthlyKgCo2eSaved: number;
  annualKgCo2eSaved: number;
  commuteAnnualKgCo2eSaved: number;
  avoidedTripsAnnualKgCo2eSaved: number;
  householdAnnualKgCo2eSaved: number;
  assumptions: string[];
  isPositiveSavings: boolean;
}

export interface CommunityChallenge {
  id: string;
  title: string;
  category: 'mobility' | 'energy' | 'awareness' | 'school_clean_air';
  description: string;
  actionChecklist: string[];
  expectedBenefit: string;
  impactType: ImpactType;
  sampleParticipantsDemo: number;
}

export interface AppSettings {
  preferDemoMode: boolean;
  aqiStandard: AqiStandard;
  reducedMotion: boolean;
  highContrastFocus: boolean;
}

export interface SessionMessage {
  id: string;
  question: string;
  timestamp: string;
  response?: AiAssistantResponse;
  error?: string;
}
