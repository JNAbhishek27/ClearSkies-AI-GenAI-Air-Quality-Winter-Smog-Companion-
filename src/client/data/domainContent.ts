import type { CommunityChallenge, ImpactType } from '../../shared/types.ts';

export type HouseholdEnvironmentFilter =
  | 'all'
  | 'small_apartment'
  | 'large_home'
  | 'budget_conscious'
  | 'no_purifier';

export type EvidenceTier = 'strong_evidence' | 'housekeeping_practice';

export interface IndoorActionGuide {
  id: string;
  title: string;
  evidenceTier: EvidenceTier;
  environments: Exclude<HouseholdEnvironmentFilter, 'all'>[];
  action: string;
  whyItMatters: string;
  howToImplement: string;
  expectedBenefit: string;
  impactType: ImpactType;
}

export const INDOOR_AIR_GUIDES: IndoorActionGuide[] = [
  {
    id: 'hepa-filtration',
    title: 'Sized True-HEPA Air Purification in Occupied Rooms',
    evidenceTier: 'strong_evidence',
    environments: ['small_apartment', 'large_home'],
    action: 'Run a True-HEPA (H13 or CADR-matched) purifier continuously in the bedroom or main living space with doors closed.',
    whyItMatters: 'HEPA media physically captures 99.97% of 0.3-micron airborne particles, directly lowering indoor PM2.5 exposure during severe outdoor smog.',
    howToImplement: 'Match the purifier CADR (Clean Air Delivery Rate) to room floor area, place it away from walls/curtains, and replace pre-filters on schedule.',
    expectedBenefit: 'Substantial reduction in indoor fine particulate concentration when windows are closed.',
    impactType: 'measured',
  },
  {
    id: 'kitchen-exhaust',
    title: 'Active Kitchen Exhaust & Lidded Cooking',
    evidenceTier: 'strong_evidence',
    environments: ['small_apartment', 'large_home', 'budget_conscious', 'no_purifier'],
    action: 'Turn on ducted range hoods before lighting the stove and keep lids on pans during frying, boiling, or tadka.',
    whyItMatters: 'Cooking on gas or high-heat oil generates sharp indoor PM2.5 and NO2 spikes that can briefly exceed outdoor smog levels.',
    howToImplement: 'Use back burners under the hood canopy, run the exhaust for 10 minutes after cooking stops, and clean grease mesh filters monthly.',
    expectedBenefit: 'Prevents acute indoor particulate peaks right inside family living spaces.',
    impactType: 'measured',
  },
  {
    id: 'zero-indoor-combustion',
    title: 'Eliminate Tobacco Smoke, Incense, Candles & Mosquito Coils',
    evidenceTier: 'strong_evidence',
    environments: ['small_apartment', 'large_home', 'budget_conscious', 'no_purifier'],
    action: 'Enforce a strict zero-combustion rule indoors during winter smog months.',
    whyItMatters: 'Burning incense sticks, scented candles, or coils emits ultrafine soot and toxic VOCs inside sealed winter homes where smoke cannot disperse.',
    howToImplement: 'Switch to electric diffusers without combustion, electric mosquito racquets/nets, and outdoor-only smoking strictly away from doorways.',
    expectedBenefit: 'Eliminates avoidable high-concentration indoor particulate sources at zero recurring cost.',
    impactType: 'measured',
  },
  {
    id: 'timed-ventilation',
    title: 'Targeted Midday Cross-Ventilation vs Smog Sealing',
    evidenceTier: 'strong_evidence',
    environments: ['small_apartment', 'large_home', 'budget_conscious', 'no_purifier'],
    action: 'Keep windows closed during morning/evening inversion peaks and ventilate briefly only when outdoor AQI dips.',
    whyItMatters: 'Sealing rooms continuously without fresh-air breaks raises indoor CO2 and humidity; timing short midday air exchanges balances oxygen and particulates.',
    howToImplement: 'Check hourly AQI first. When outdoor readings drop midday, open windows on opposite sides for 10–15 minutes; otherwise seal window gaps with weather stripping.',
    expectedBenefit: 'Reduces outdoor smog infiltration during peak hours while keeping indoor air fresh.',
    impactType: 'estimated',
  },
  {
    id: 'hvac-merv13',
    title: 'Upgrade Central HVAC Filters to MERV-13 (Where Compatible)',
    evidenceTier: 'strong_evidence',
    environments: ['large_home'],
    action: 'Inspect central heating/cooling air handlers and upgrade compatible filter slots to MERV-11 or MERV-13.',
    whyItMatters: 'Standard coarse fiberglass filters only catch large lint and let fine PM2.5 recirculate throughout multi-room homes.',
    howToImplement: 'Verify blower static-pressure compatibility with your HVAC manual before upgrading from MERV-8 to MERV-13, and replace every 60–90 days in smog season.',
    expectedBenefit: 'Filters recirculated air across multiple rooms simultaneously.',
    impactType: 'measured',
  },
  {
    id: 'wet-mopping',
    title: 'Wet Mopping & Damp Microfiber Dusting Instead of Dry Sweeping',
    evidenceTier: 'housekeeping_practice',
    environments: ['small_apartment', 'large_home', 'budget_conscious', 'no_purifier'],
    action: 'Replace dry brooms and feather dusters with damp mops and damp microfiber cloths.',
    whyItMatters: 'Dry sweeping re-suspends settled road dust and heavy particulates back into breathing height.',
    howToImplement: 'Wipe window sills, entry mats, and floors with a damp cloth daily; leave outdoor shoes at the entrance.',
    expectedBenefit: 'Reduces re-suspended coarse dust (PM10) without needing specialized equipment.',
    impactType: 'qualitative',
  },
  {
    id: 'diy-box-fan-filter',
    title: 'Budget MERV-13 Box-Fan / Corsi-Rosenthal Filter (No Commercial Purifier)',
    evidenceTier: 'strong_evidence',
    environments: ['budget_conscious', 'no_purifier', 'small_apartment'],
    action: 'If commercial HEPA units are unaffordable, tape a certified MERV-13 furnace filter securely to a modern safety-certified box fan.',
    whyItMatters: 'Peer-reviewed indoor air studies show well-sealed MERV-13 fan filters deliver high particulate CADR at a fraction of commercial purifier cost.',
    howToImplement: 'Use a newer thermally-protected box fan, seal edges completely with painter/duct tape so air passes through the filter media, and never leave unattended if fan overheats.',
    expectedBenefit: 'Cost-effective indoor PM2.5 reduction for households without commercial HEPA devices.',
    impactType: 'estimated',
  },
  {
    id: 'clean-zone-bedroom',
    title: 'Designate One Low-Leakage "Clean Air Room" for Sleep',
    evidenceTier: 'housekeeping_practice',
    environments: ['budget_conscious', 'no_purifier', 'large_home', 'small_apartment'],
    action: 'Focus weather-stripping, door-draft snakes, and any single purifier on the room where children or older adults sleep.',
    whyItMatters: 'Families spend 7–9 consecutive hours sleeping; prioritizing one sealed bedroom maximizes protection on a tight budget.',
    howToImplement: 'Place rolled towels or foam draft strips at door/window bottoms, remove heavy dust-trapping clutter, and keep bedroom doors closed overnight.',
    expectedBenefit: 'Concentrates cleaner air protection for the most vulnerable hours of the day.',
    impactType: 'qualitative',
  },
];

export interface SustainableAlternativeItem {
  id: string;
  category: 'commute' | 'energy' | 'habits';
  conventionalOption: string;
  sustainableAlternative: string;
  estimatedEmissionsDiff: string;
  impactType: ImpactType;
  costConsiderations: string;
  practicalBenefits: string;
  limitations: string;
  assumptions: string;
}

export const SUSTAINABLE_ALTERNATIVES: SustainableAlternativeItem[] = [
  {
    id: 'solo-car-vs-metro',
    category: 'commute',
    conventionalOption: 'Solo Medium Petrol Car (15 km daily round trip)',
    sustainableAlternative: 'Urban Metro / Light Rail or Electric Bus',
    estimatedEmissionsDiff: '~1.2 to 2.0 kg CO2e saved per commute day (Estimated)',
    impactType: 'estimated',
    costConsiderations: 'Typically 50–75% lower monthly cost than fuel + parking.',
    practicalBenefits: 'Avoids winter traffic stress and removes one tailpipe vehicle from congested urban corridors.',
    limitations: 'Requires safe N95 mask protection on outdoor walking transfers during severe smog; dependent on station proximity.',
    assumptions: 'Based on DEFRA 2024 passenger-km averages (0.17 kg CO2e/km solo petrol car vs 0.035–0.089 kg CO2e/km rail/bus).',
  },
  {
    id: 'solo-car-vs-carpool',
    category: 'commute',
    conventionalOption: 'Three Colleagues Driving Separate Petrol Cars',
    sustainableAlternative: '3-Person Neighborhood or Office Carpool',
    estimatedEmissionsDiff: '~67% per-passenger CO2e reduction vs solo driving (Estimated)',
    impactType: 'estimated',
    costConsiderations: 'Splits fuel, tolls, and parking three ways immediately with zero capital purchase.',
    practicalBenefits: 'Practical in suburbs lacking metro coverage; keeps riders inside cabin air filtration.',
    limitations: 'Requires schedule coordination and trust among coworkers or school parents.',
    assumptions: 'Assumes identical route length and 3 occupants sharing one medium petrol sedan.',
  },
  {
    id: 'petrol-vs-ev',
    category: 'commute',
    conventionalOption: 'Petrol Hatchback / Sedan (10,000 km/year)',
    sustainableAlternative: 'Battery Electric Vehicle (Grid-Charged)',
    estimatedEmissionsDiff: '~900 to 1,100 kg CO2e/year lower operational emissions on mixed grids (Estimated)',
    impactType: 'estimated',
    costConsiderations: 'Higher upfront purchase price; lower per-km charging and maintenance cost.',
    practicalBenefits: 'Zero street-level tailpipe exhaust (NOx and exhaust PM2.5) inside dense neighborhoods.',
    limitations: 'Lifecycle CO2e depends on coal vs renewable share of the local power grid; brake/tire wear particulates still occur.',
    assumptions: 'Assumes ~0.17 kg/km petrol vs ~0.068 kg/km EV at 0.45 kg CO2e/kWh grid average.',
  },
  {
    id: 'single-use-vs-reusable',
    category: 'habits',
    conventionalOption: 'Daily Single-Use Takeaway Cups, Bags & Plastic Packaging',
    sustainableAlternative: 'Reusable Insulated Bottle, Cloth Tote & Lunch Containers',
    estimatedEmissionsDiff: 'Qualitative / modest per-household reduction; prevents waste incineration pressure',
    impactType: 'qualitative',
    costConsiderations: 'Small one-time cost; pays back quickly via avoided bag/container fees.',
    practicalBenefits: 'Reduces municipal plastic waste volume, lowering open-burning smog hazards in cities where waste burning occurs.',
    limitations: 'Minimal direct effect on daily personal PM2.5 exposure; requires washing habits.',
    assumptions: 'Lifecycle impact depends on repeated reuse (20+ uses per cloth bag or steel bottle).',
  },
  {
    id: 'space-heater-vs-efficiency',
    category: 'energy',
    conventionalOption: 'Uncalibrated High-Wattage Resistive Space Heaters in Drafty Rooms',
    sustainableAlternative: 'Weather-Stripped Room Sealing + Inverter Heat Pump / Layered Warmth',
    estimatedEmissionsDiff: '~150 to 300 kg CO2e/winter season saved when sealing & lowering setpoint 1–2°C (Estimated)',
    impactType: 'estimated',
    costConsiderations: 'Weather stripping is very low cost ($5–$15); inverter heat pumps cost more upfront than coil heaters.',
    practicalBenefits: 'Simultaneously slows outdoor winter smog infiltration through window cracks and reduces winter electricity bills.',
    limitations: 'Rental apartments may limit permanent window modifications; reversible foam tape helps.',
    assumptions: 'Assumes 2,000 W heater usage reduction across ~90 winter days.',
  },
  {
    id: 'extra-trips-vs-remote',
    category: 'commute',
    conventionalOption: 'Daily Separate Errand & Office Trips in Peak Smog',
    sustainableAlternative: 'Hybrid Remote Work (2 days/week) + Batched Weekly Errands',
    estimatedEmissionsDiff: '~40% commute emissions avoided on remote days (Estimated)',
    impactType: 'estimated',
    costConsiderations: 'Saves fuel and transit fares directly; minor home electricity increase.',
    practicalBenefits: 'Eliminates commuter exposure during severe morning smog episodes for the entire workday.',
    limitations: 'Not possible for frontline, industrial, retail, or outdoor service workers.',
    assumptions: 'Assumes 2 out of 5 commute days shifted to remote without extra evening driving.',
  },
];

export interface FamilyGroupGuidance {
  id: 'children' | 'older_adults' | 'respiratory' | 'outdoor_workers' | 'daily_commuters';
  label: string;
  headline: string;
  outdoorPrecautions: string[];
  commuteAndSchoolGuidance: string[];
  indoorExposureReduction: string[];
  whenToSeekMedicalHelp: string[];
}

export const FAMILY_GROUP_GUIDANCE: FamilyGroupGuidance[] = [
  {
    id: 'children',
    label: 'Children & Infants',
    headline: 'Developing lungs breathe faster per kilogram of body weight, increasing particulate dose during active play.',
    outdoorPrecautions: [
      'Move outdoor sports, running, and playground sessions indoors whenever US AQI exceeds 150 (or India NAQI exceeds 200).',
      'Even at Moderate-to-Sensitive levels (AQI 101–150), shorten intense field play and schedule breaks away from roads.',
      'Standard adult N95 respirators do not seal safely on toddlers or very young children; keeping infants indoors in filtered rooms is safer than forcing tight masks.',
    ],
    commuteAndSchoolGuidance: [
      'Request indoor physical education (PE) and indoor lunch breaks from schools during winter smog advisories.',
      'Wait indoors until the school bus arrives rather than standing beside idling vehicles at the curb.',
    ],
    indoorExposureReduction: [
      'Prioritize HEPA filtration or a weather-stripped clean-air bedroom where children sleep.',
      'Wet-mop playroom floors daily so children crawling or playing near floor level do not inhale settled dust.',
    ],
    whenToSeekMedicalHelp: [
      'Rapid or labored breathing, wheezing, chest retractions, persistent coughing fits, unusual lethargy, or bluish lips/nails require urgent pediatric medical evaluation.',
    ],
  },
  {
    id: 'older_adults',
    label: 'Older Adults (65+)',
    headline: 'Fine PM2.5 particles cross deep into lung tissue and can aggravate cardiovascular and blood-pressure strain.',
    outdoorPrecautions: [
      'Postpone early-morning winter walks until midday or shift them to indoor hallways/malls during AQI > 100.',
      'Avoid shoveling, brisk stair climbing, or heavy outdoor chores during poor air quality days.',
    ],
    commuteAndSchoolGuidance: [
      'Schedule routine clinic visits and errands during midday hours rather than peak rush-hour smog.',
      'Wear a comfortable, well-sealed N95/FFP2 respirator (without breathing resistance discomfort) if unavoidable travel occurs.',
    ],
    indoorExposureReduction: [
      'Keep indoor humidity comfortable (30–50%) and avoid incense, wood fireplaces, or smoking indoors.',
      'Keep prescription inhalers or heart medications easily accessible and up to date.',
    ],
    whenToSeekMedicalHelp: [
      'Seek immediate medical care for chest tightness, unexplained shortness of breath at rest, dizziness, palpitations, or swelling.',
    ],
  },
  {
    id: 'respiratory',
    label: 'Asthma & Respiratory Sensitivities',
    headline: 'Airway inflammation makes individuals with asthma, COPD, or chronic allergies reactive even at Moderate-to-Sensitive AQI.',
    outdoorPrecautions: [
      'Carry prescribed rescue inhalers on every outing and follow your clinician’s written Asthma/COPD Action Plan.',
      'Avoid outdoor exertion starting at AQI 101+ and wear a fitted N95/FFP2 mask on smoky outdoor days.',
    ],
    commuteAndSchoolGuidance: [
      'Use enclosed air-filtered transit with recirculation mode or metro rail instead of open two-wheelers or roadside walking.',
      'Coordinate remote work or flexible arrival times with employers during severe winter smog alerts.',
    ],
    indoorExposureReduction: [
      'Run a True-HEPA purifier continuously in the bedroom and avoid aerosol sprays, harsh bleach fumes, and frying smoke.',
      'Wash bedding weekly in hot water (where appropriate) to reduce concurrent allergen load.',
    ],
    whenToSeekMedicalHelp: [
      'Contact a healthcare provider promptly if rescue inhaler use increases, peak flow drops, or wheezing/shortness of breath does not ease indoors.',
    ],
  },
  {
    id: 'outdoor_workers',
    label: 'Outdoor Workers',
    headline: 'Extended shift hours outdoors multiply cumulative particulate exposure even during moderate smog.',
    outdoorPrecautions: [
      'Use properly fitted NIOSH-certified N95 or EN-149 FFP2 respirators (not loose cloth or surgical masks, which leak fine PM2.5 around edges).',
      'Replace disposable respirators when breathing resistance increases, straps loosen, or the mask becomes damp or soiled.',
      'Take rest breaks inside enclosed, ventilated break rooms whenever possible rather than beside running engines.',
    ],
    commuteAndSchoolGuidance: [
      'Change outer work jackets and wash face/hands upon returning home so settled dust is not carried onto family bedding.',
    ],
    indoorExposureReduction: [
      'Keep sleeping quarters strictly smoke-free and wet-wiped so airways get genuine overnight recovery.',
    ],
    whenToSeekMedicalHelp: [
      'Seek prompt clinical attention for persistent cough lasting more than a few days, wheezing, chest pain, or severe fatigue.',
    ],
  },
  {
    id: 'daily_commuters',
    label: 'Daily Commuters',
    headline: 'Roadside traffic corridors often register higher PM2.5 concentrations than neighborhood background monitors.',
    outdoorPrecautions: [
      'Wear a fitted N95/FFP2 respirator when riding two-wheelers, waiting at open bus stops, or walking along arterial roads during AQI >= 101.',
      'Choose parallel quiet residential streets rather than main highways when walking short distances.',
    ],
    commuteAndSchoolGuidance: [
      'Inside cars or taxis during heavy traffic or tunnel commutes, switch climate control to "recirculate" with windows closed (open periodically on long drives to avoid CO2 buildup).',
      'Combine errands or shift to electric metro rail when available to reduce both exposure and street emissions.',
    ],
    indoorExposureReduction: [
      'Use cabin air filters rated for fine particulates if driving regularly, and keep home entryways wiped clean.',
    ],
    whenToSeekMedicalHelp: [
      'Consult a clinician if commute exposure repeatedly triggers headaches, throat burning, chest tightness, or persistent dry cough.',
    ],
  },
];

export const COMMUNITY_CHALLENGES: CommunityChallenge[] = [
  {
    id: 'carpool-week',
    title: '5-Day Neighborhood & School Carpool',
    category: 'mobility',
    description: 'Coordinate with 2–3 nearby families or coworkers to consolidate solo car commutes during winter smog peaks.',
    actionChecklist: [
      'Identify 1–2 neighbors sharing your morning route or school drop-off.',
      'Rotate driving duties across weekdays to avoid extra solo cars on the road.',
      'Keep cabin air on recirculate during congested intersections.',
    ],
    expectedBenefit: 'Cuts per-person commute CO2e by roughly two-thirds in a 3-person carpool while lowering local street congestion.',
    impactType: 'estimated',
    sampleParticipantsDemo: 142,
  },
  {
    id: 'transit-switch',
    title: 'Public Transit & Metro Smog-Alert Pledge',
    category: 'mobility',
    description: 'Shift at least 3 weekly solo vehicle trips to urban metro, rail, or electric/city bus services.',
    actionChecklist: [
      'Load a transit smartcard or mobile pass ahead of winter smog episodes.',
      'Pair short station walks with a fitted N95 respirator when AQI >= 101.',
      'Track avoided vehicle kilometers in the Impact Calculator.',
    ],
    expectedBenefit: 'Eliminates direct personal tailpipe emissions and lowers per-passenger CO2e.',
    impactType: 'estimated',
    sampleParticipantsDemo: 218,
  },
  {
    id: 'no-idle-zone',
    title: 'School Gate & Apartment No-Idle Zone',
    category: 'school_clean_air',
    description: 'Turn off car and two-wheeler engines whenever waiting more than 30 seconds at school gates, markets, or apartment pickups.',
    actionChecklist: [
      'Switch off ignition while waiting at school pickup lines or railway crossings.',
      'Share polite no-idling reminders with residential welfare associations (RWAs).',
      'Encourage children to wait inside school lobbies until pickup arrives.',
    ],
    expectedBenefit: 'Reduces concentrated exhaust plumes directly where children breathe at curb height.',
    impactType: 'qualitative',
    sampleParticipantsDemo: 96,
  },
  {
    id: 'winter-energy-saver',
    title: 'Winter Household Energy & Zero-Combustion Week',
    category: 'energy',
    description: 'Seal window drafts, trim space-heating overconsumption, and keep indoor spaces free of incense, candles, or trash burning.',
    actionChecklist: [
      'Check window frames for cold air drafts and install removable weather strips.',
      'Power off idle electronics and standby heaters overnight.',
      'Never burn garden leaves or household waste outdoors; report open waste burning to municipal helplines.',
    ],
    expectedBenefit: 'Lowers winter peak electricity/fuel demand and prevents localized toxic smoke spikes.',
    impactType: 'qualitative',
    sampleParticipantsDemo: 174,
  },
];
