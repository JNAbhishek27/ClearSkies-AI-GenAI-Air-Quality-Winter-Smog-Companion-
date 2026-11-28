import type { CityOption } from './types.ts';

/**
 * Curated catalog of major Indian and international cities.
 * sampleBaseline values represent clearly labeled demonstration data used ONLY
 * when the live Open-Meteo Air Quality API is unavailable or Demo Mode is selected.
 */
export const CURATED_CITIES: CityOption[] = [
  {
    id: 'new-delhi',
    name: 'New Delhi',
    country: 'India',
    regionLabel: 'Indo-Gangetic Plain',
    latitude: 28.6139,
    longitude: 77.209,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'Winter temperature inversions, calm wind speeds, vehicular exhaust, biomass burning, and regional dust frequently drive severe PM2.5 episodes.',
    sampleBaseline: {
      usAqi: 268,
      pm25: 192.4,
      pm10: 274.0,
      hourlyPm25: [168, 175, 184, 198, 212, 224, 218, 205, 194, 186, 180, 192],
      hourlyUsAqi: [218, 225, 234, 248, 262, 274, 268, 255, 244, 236, 230, 268],
    },
  },
  {
    id: 'gurugram',
    name: 'Gurugram',
    country: 'India',
    regionLabel: 'NCR, Haryana',
    latitude: 28.4595,
    longitude: 77.0266,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'Shares NCR winter inversion boundary layer conditions alongside highway commuter corridors and construction dust.',
    sampleBaseline: {
      usAqi: 242,
      pm25: 166.0,
      pm10: 238.5,
      hourlyPm25: [148, 152, 160, 172, 185, 190, 184, 175, 168, 162, 158, 166],
      hourlyUsAqi: [199, 202, 210, 222, 235, 240, 234, 225, 218, 212, 208, 242],
    },
  },
  {
    id: 'noida',
    name: 'Noida',
    country: 'India',
    regionLabel: 'NCR, Uttar Pradesh',
    latitude: 28.5355,
    longitude: 77.391,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'High-density commuter corridors and stagnant winter nocturnal air lead to elevated morning and late-evening PM2.5 peaks.',
    sampleBaseline: {
      usAqi: 254,
      pm25: 179.5,
      pm10: 256.2,
      hourlyPm25: [158, 164, 170, 186, 198, 206, 196, 188, 180, 172, 174, 180],
      hourlyUsAqi: [208, 214, 220, 236, 248, 256, 246, 238, 230, 222, 224, 254],
    },
  },
  {
    id: 'lucknow',
    name: 'Lucknow',
    country: 'India',
    regionLabel: 'Uttar Pradesh',
    latitude: 26.8467,
    longitude: 80.9462,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'Low winter mixing heights across the central Gangetic plain trap fine particulates from urban traffic and domestic heating.',
    sampleBaseline: {
      usAqi: 218,
      pm25: 146.2,
      pm10: 204.0,
      hourlyPm25: [130, 134, 142, 154, 164, 168, 158, 150, 144, 140, 142, 146],
      hourlyUsAqi: [189, 191, 196, 204, 214, 218, 208, 200, 197, 195, 196, 218],
    },
  },
  {
    id: 'patna',
    name: 'Patna',
    country: 'India',
    regionLabel: 'Bihar',
    latitude: 25.5941,
    longitude: 85.1376,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'River-valley winter fog and fine particulate accumulation frequently create dense morning haze and elevated PM2.5.',
    sampleBaseline: {
      usAqi: 231,
      pm25: 158.0,
      pm10: 222.0,
      hourlyPm25: [142, 148, 156, 168, 176, 180, 170, 162, 156, 152, 154, 158],
      hourlyUsAqi: [196, 199, 206, 218, 226, 230, 220, 212, 206, 202, 204, 231],
    },
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    country: 'India',
    regionLabel: 'Maharashtra',
    latitude: 19.076,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'Coastal sea-breeze reversals in winter can trap urban traffic and construction particulates along inland neighborhoods.',
    sampleBaseline: {
      usAqi: 148,
      pm25: 54.6,
      pm10: 108.4,
      hourlyPm25: [48, 50, 54, 60, 64, 62, 58, 53, 51, 52, 53, 55],
      hourlyUsAqi: [132, 137, 147, 153, 155, 154, 152, 144, 139, 142, 144, 148],
    },
  },
  {
    id: 'kolkata',
    name: 'Kolkata',
    country: 'India',
    regionLabel: 'West Bengal',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'Calm post-monsoon and winter winds slow particulate dispersion across dense metropolitan transit corridors.',
    sampleBaseline: {
      usAqi: 186,
      pm25: 108.5,
      pm10: 162.0,
      hourlyPm25: [92, 98, 106, 118, 124, 120, 114, 108, 104, 102, 105, 109],
      hourlyUsAqi: [170, 173, 177, 183, 187, 184, 181, 178, 176, 175, 177, 186],
    },
  },
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    country: 'India',
    regionLabel: 'Karnataka',
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'Elevated plateau winds typically assist dispersion, though peak-hour traffic corridors still cause localized particulate spikes.',
    sampleBaseline: {
      usAqi: 84,
      pm25: 26.8,
      pm10: 54.2,
      hourlyPm25: [22, 24, 28, 32, 30, 27, 25, 24, 25, 26, 27, 27],
      hourlyUsAqi: [72, 76, 84, 93, 89, 82, 78, 76, 78, 80, 82, 84],
    },
  },
  {
    id: 'chennai',
    name: 'Chennai',
    country: 'India',
    regionLabel: 'Tamil Nadu',
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'Coastal circulation moderates severe buildup, with morning rush hours and industrial corridors creating localized moderate haze.',
    sampleBaseline: {
      usAqi: 78,
      pm25: 23.9,
      pm10: 49.0,
      hourlyPm25: [20, 22, 26, 29, 27, 24, 22, 21, 22, 23, 24, 24],
      hourlyUsAqi: [68, 72, 80, 87, 82, 76, 72, 70, 72, 74, 76, 78],
    },
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    country: 'India',
    regionLabel: 'Telangana',
    latitude: 17.385,
    longitude: 78.4867,
    timezone: 'Asia/Kolkata',
    winterSmogContext:
      'Cool winter mornings can create shallow surface inversions with elevated road dust and commuter emissions.',
    sampleBaseline: {
      usAqi: 112,
      pm25: 39.8,
      pm10: 78.0,
      hourlyPm25: [34, 36, 41, 46, 44, 40, 38, 36, 37, 38, 39, 40],
      hourlyUsAqi: [97, 102, 115, 127, 122, 112, 107, 102, 105, 107, 110, 112],
    },
  },
  {
    id: 'lahore',
    name: 'Lahore',
    country: 'Pakistan',
    regionLabel: 'Punjab',
    latitude: 31.5204,
    longitude: 74.3587,
    timezone: 'Asia/Karachi',
    winterSmogContext:
      'Severe winter smog episodes develop under calm cold-air inversions combined with regional transport, industry, and agricultural residue smoke.',
    sampleBaseline: {
      usAqi: 294,
      pm25: 219.0,
      pm10: 302.0,
      hourlyPm25: [195, 204, 215, 228, 240, 245, 235, 222, 216, 210, 214, 219],
      hourlyUsAqi: [245, 254, 265, 278, 290, 295, 285, 272, 266, 260, 264, 294],
    },
  },
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    regionLabel: 'Greater London',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
    winterSmogContext:
      'Cold high-pressure winter days can elevate NO2 and PM2.5 from domestic wood-burning stoves and road transport.',
    sampleBaseline: {
      usAqi: 52,
      pm25: 12.6,
      pm10: 22.5,
      hourlyPm25: [10, 11, 13, 15, 14, 13, 12, 11, 11, 12, 12, 13],
      hourlyUsAqi: [42, 46, 53, 57, 55, 53, 50, 46, 46, 50, 50, 52],
    },
  },
  {
    id: 'beijing',
    name: 'Beijing',
    country: 'China',
    regionLabel: 'North China Plain',
    latitude: 39.9042,
    longitude: 116.4074,
    timezone: 'Asia/Shanghai',
    winterSmogContext:
      'Regional heating demand and stagnant winter meteorological episodes can cause multi-day particulate accumulation.',
    sampleBaseline: {
      usAqi: 136,
      pm25: 49.4,
      pm10: 88.0,
      hourlyPm25: [42, 45, 49, 55, 58, 54, 50, 47, 46, 47, 48, 49],
      hourlyUsAqi: [117, 124, 134, 149, 152, 147, 137, 129, 127, 129, 132, 136],
    },
  },
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    country: 'United States',
    regionLabel: 'Southern California',
    latitude: 34.0522,
    longitude: -118.2437,
    timezone: 'America/Los_Angeles',
    winterSmogContext:
      'Basin topography and winter inversions trap vehicle and port emissions near the surface.',
    sampleBaseline: {
      usAqi: 74,
      pm25: 22.1,
      pm10: 41.0,
      hourlyPm25: [18, 19, 22, 26, 25, 23, 21, 20, 20, 21, 22, 22],
      hourlyUsAqi: [63, 66, 72, 80, 78, 74, 70, 68, 68, 70, 72, 74],
    },
  },
  {
    id: 'warsaw',
    name: 'Warsaw',
    country: 'Poland',
    regionLabel: 'Masovia',
    latitude: 52.2297,
    longitude: 21.0122,
    timezone: 'Europe/Warsaw',
    winterSmogContext:
      'Cold winter evenings with solid-fuel residential heating and light winds raise local PM2.5 and PM10 levels.',
    sampleBaseline: {
      usAqi: 108,
      pm25: 38.2,
      pm10: 59.0,
      hourlyPm25: [30, 32, 36, 42, 46, 44, 40, 37, 36, 36, 37, 38],
      hourlyUsAqi: [89, 93, 102, 117, 127, 122, 112, 105, 102, 102, 105, 108],
    },
  },
  {
    id: 'singapore',
    name: 'Singapore',
    country: 'Singapore',
    regionLabel: 'Southeast Asia',
    latitude: 1.3521,
    longitude: 103.8198,
    timezone: 'Asia/Singapore',
    winterSmogContext:
      'Typically well-ventilated maritime air, with occasional seasonal transboundary haze episodes.',
    sampleBaseline: {
      usAqi: 44,
      pm25: 10.5,
      pm10: 21.0,
      hourlyPm25: [9, 10, 11, 12, 11, 10, 10, 9, 10, 10, 10, 11],
      hourlyUsAqi: [38, 42, 46, 50, 46, 42, 42, 38, 42, 42, 42, 44],
    },
  },
];

export function findCityById(cityId: string): CityOption | undefined {
  return CURATED_CITIES.find((city) => city.id === cityId);
}

export function findNearestCity(latitude: number, longitude: number): CityOption {
  let nearest = CURATED_CITIES[0];
  let bestDistSq = Number.POSITIVE_INFINITY;

  for (const city of CURATED_CITIES) {
    const dLat = city.latitude - latitude;
    const dLon = city.longitude - longitude;
    const distSq = dLat * dLat + dLon * dLon;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      nearest = city;
    }
  }

  return nearest;
}
