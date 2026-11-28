# ClearSkies AI – Personal Air Quality & Winter Smog Companion

ClearSkies AI is a full-stack, GenAI-powered environmental intelligence web application designed to help families and communities navigate severe winter smog and urban air pollution. It pairs location-aware air quality monitoring with personalized low-emission daily routines, indoor air optimization, sustainable lifestyle comparisons, and transparent emissions impact estimates.

---

## Key Features

1. **Personalized Air Quality Dashboard**
   - Live air quality telemetry via the **Open-Meteo Air Quality API** (PM2.5, PM10, US EPA AQI, and 24-hour trend progression) with automatic, clearly labeled **Sample Demonstration Data** fallback if live upstream services are unavailable.
   - Quick-select catalog of major Indian and international cities, global city search via Open-Meteo Geocoding, and optional city-level browser geolocation.
   - Interactive comparison between **US EPA AQI** and estimated **India CPCB NAQI** standards, plus an accessible toggleable data table for the pollution trend chart.

2. **AI Clean-Air Assistant**
   - Powered server-side by the Google Gemini API (`gemini-4-hydrogen` via `@google/genai`).
   - Adapts recommendations to city AQI, household size, children/older adults/respiratory sensitivities, commute mode, indoor filtration setup, and budget preference—without collecting exact street addresses or personal identity data.
   - Enforces structured JSON schema validation and safety guardrails (such as preventing unsafe outdoor exercise recommendations when AQI >= 151) while clearly separating established public-health guidance from AI suggestions.

3. **Smart Daily Routine Planner**
   - Immediate Morning, Afternoon, Evening, and Night guidance grounded in local AQI and household profile, with one-click Gemini AI personalization.

4. **Indoor Air Quality Optimizer**
   - Evidence-tiered indoor actions filtered by home profile (**Small Apartments**, **Large Homes**, **Budget-Conscious**, and **Without Air Purifier**).
   - Explicitly warns against ozone generators and clarifies that ordinary houseplants do not meaningfully filter severe winter PM2.5 smog.

5. **Sustainable Everyday Alternatives**
   - Side-by-side comparisons (solo driving vs. metro/carpool/EV, resistive heating vs. weatherization, single-use vs. reusable) with estimated emissions differences, cost considerations, practical benefits, and limitations.

6. **Environmental Impact Calculator**
   - Real-time daily, weekly, monthly, and annual estimated **CO2e** savings calculator using documented DEFRA/IEA emission factors.
   - Includes an explicit educational distinction between greenhouse gas reductions (**CO2e**) and local particulate air pollution (**PM2.5**).

7. **Family Protection Mode**
   - Preventive guidance tailored for **Children & Infants**, **Older Adults**, **Asthma & Respiratory Sensitivities**, **Outdoor Workers**, and **Daily Commuters**, including non-diagnostic red flags on when to seek medical help.

8. **Community Action Hub**
   - Privacy-preserving neighborhood clean-air challenges and interactive checklists with clearly labeled demonstration baseline participant counts.

9. **Settings & Privacy Controls**
   - Toggle Demo Mode, choose default AQI standard (US EPA or India NAQI), toggle reduced motion, and reset locally stored browser preferences in one click.

---

## Tech Stack

- **Frontend:** React 19, TypeScript (`strict: true`), Vite, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express
- **AI Integration:** Google Gemini API (`@google/genai`, server-side only)
- **Air Quality Data:** Open-Meteo Air Quality & Geocoding APIs
- **Validation:** Zod
- **Testing:** Vitest, React Testing Library, jsdom, Supertest

---

## Project Structure

```text
├── server.ts                          # Express + Vite full-stack entry point (port 3000)
├── vite.config.ts                     # Vite build & server configuration
├── vitest.config.ts                   # Vitest test configuration
├── .env.example                       # Environment variable template (no secrets)
├── src/
│   ├── App.tsx                        # Main application layout & view orchestration
│   ├── index.css                      # Tailwind CSS v4 theme & accessibility styles
│   ├── shared/
│   │   ├── types.ts                   # Shared TypeScript domain interfaces
│   │   ├── cities.ts                  # Curated city catalog & sample baseline datasets
│   │   ├── aqi.ts                     # AQI classification, CPCB NAQI estimation & guidance
│   │   ├── emissions.ts               # Documented emission factors & CO2e calculator
│   │   └── schemas.ts                 # Zod request/response schemas & AI safety guardrails
│   ├── server/
│   │   ├── app.ts                     # Express API routes, rate limiting & validation
│   │   ├── services/
│   │   │   ├── airQualityService.ts   # Open-Meteo integration, caching & demo fallback
│   │   │   └── geminiService.ts       # Server-side Gemini structured JSON service
│   │   └── utils/
│   │       └── cache.ts               # Bounded in-memory TTL cache
│   └── client/
│       ├── components/                # Layout shell, charts, common UI & 9 feature views
│       ├── data/                      # Baseline routine builder & domain guidance content
│       └── hooks/                     # Data fetching, debounce & local persistence hooks
└── tests/
    ├── unit/                          # AQI, emissions & schema/guardrail unit tests
    ├── api/                           # Express route integration tests (Supertest)
    └── components/                    # React UI & accessibility tests
```

---

## Getting Started

### Prerequisites

- Node.js 20+ (22+ recommended)
- A Google Gemini API key (required only for AI Assistant and AI Routine Personalization; all other modules and live Open-Meteo air quality data work without an API key)

### Installation & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (never commit `.env` to Git):
   ```bash
   cp .env.example .env
   ```
   Set your Gemini API key in `.env`:
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   APP_URL="http://localhost:3000"
   ```

3. **Run in development mode:**
   ```bash
   npm run dev
   ```
   The app and API server run together on `http://localhost:3000`.

4. **Build and run in production mode:**
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

---

## Testing & Verification

Run the automated test suite (unit, API integration, and React component accessibility tests):

```bash
npm test
```

Run strict TypeScript type-checking:

```bash
npm run lint
```

---

## Security & Data Transparency

- **Server-Side Secrets:** `GEMINI_API_KEY` is accessed strictly on the Express backend and never bundled or exposed to the browser.
- **Data Minimization:** No street addresses, accounts, or sensitive personal records are collected or stored.
- **Honest Data Labeling:** Live Open-Meteo readings, offline sample datasets, estimated CO2e calculations, and demonstration community metrics are explicitly labeled so simulated data is never presented as live telemetry.
