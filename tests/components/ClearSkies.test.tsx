import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildSampleReading } from '../../src/shared/aqi.ts';
import { CURATED_CITIES } from '../../src/shared/cities.ts';
import { DashboardView } from '../../src/client/components/features/DashboardView.tsx';
import { ImpactCalculatorView } from '../../src/client/components/features/ImpactCalculatorView.tsx';
import { AssistantView } from '../../src/client/components/features/AssistantView.tsx';
import type { UserLifestyleProfile } from '../../src/shared/types.ts';

import { IndoorAirView } from '../../src/client/components/features/IndoorAirView.tsx';
import { FamilyProtectionView } from '../../src/client/components/features/FamilyProtectionView.tsx';
import { RoutinePlannerView } from '../../src/client/components/features/RoutinePlannerView.tsx';
import App from '../../src/App.tsx';

const SAMPLE_DELHI = buildSampleReading(
  CURATED_CITIES[0],
  'demo',
  'Sample dataset active for test verification.'
);

const DEFAULT_TEST_PROFILE: UserLifestyleProfile = {
  cityId: 'new-delhi',
  householdSize: 4,
  hasChildren: true,
  hasOlderAdults: false,
  hasRespiratorySensitivity: false,
  commuteMode: 'petrol_car',
  commuteDistanceKm: 20,
  outdoorHabits: 'Morning walk',
  indoorSetup: 'no_purifier',
  budgetTier: 'budget_conscious',
  householdNotes: '',
};

describe('ClearSkies AI UI Component & Accessibility Tests', () => {
  it('renders DashboardView with labeled city selector, non-color-only severity text, and demo banner', () => {
    const onSelectLocation = vi.fn();
    const onRefresh = vi.fn();
    const onChangeAqiStandard = vi.fn();
    const onNavigate = vi.fn();

    render(
      <DashboardView
        reading={SAMPLE_DELHI}
        loading={false}
        error={null}
        aqiStandard="US_EPA"
        onRefresh={onRefresh}
        onSelectLocation={onSelectLocation}
        onChangeAqiStandard={onChangeAqiStandard}
        onNavigate={onNavigate}
      />
    );

    expect(screen.getByText(/Sample Demonstration Data/i)).toBeInTheDocument();
    expect(screen.getByText('Very Unhealthy')).toBeInTheDocument();

    const select = screen.getByLabelText(/Quick-Select City/i);
    fireEvent.change(select, { target: { value: 'mumbai' } });
    expect(onSelectLocation).toHaveBeenCalledWith({ cityId: 'mumbai' });

    const compareBtn = screen.getByRole('button', { name: /Compare US EPA vs India NAQI/i });
    fireEvent.click(compareBtn);
    expect(screen.getByText(/India CPCB NAQI Category/i)).toBeInTheDocument();
  });

  it('updates ImpactCalculatorView CO2e savings dynamically and explains CO2e vs PM2.5', () => {
    render(
      <ImpactCalculatorView
        defaultCommuteMode="petrol_car"
        defaultDistanceKm={20}
      />
    );

    expect(screen.getByText(/CO2e Savings vs\. Local PM2\.5 Reduction/i)).toBeInTheDocument();

    const annualBefore = screen.getByTestId('annual-co2e-savings').textContent;
    const distanceInput = screen.getByLabelText(/Daily Commute Distance/i);
    fireEvent.change(distanceInput, { target: { value: '40' } });

    const annualAfter = screen.getByTestId('annual-co2e-savings').textContent;
    expect(Number(annualAfter)).toBeGreaterThan(Number(annualBefore));
  });

  it('handles AssistantView empty state, suggested chip click, and graceful API error state', async () => {
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({
        error: 'AI assistant is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      }),
    }) as unknown as typeof fetch;

    const onUpdateProfile = vi.fn();
    const onAddMessage = vi.fn();
    const onClearMessages = vi.fn();

    render(
      <AssistantView
        reading={SAMPLE_DELHI}
        profile={DEFAULT_TEST_PROFILE}
        onUpdateProfile={onUpdateProfile}
        messages={[]}
        onAddMessage={onAddMessage}
        onClearMessages={onClearMessages}
      />
    );

    expect(screen.getByText(/No questions asked in this session yet/i)).toBeInTheDocument();

    const chip = screen.getByRole('button', {
      name: /How can I improve indoor air quality without expensive equipment\?/i,
    });
    fireEvent.click(chip);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/GEMINI_API_KEY/i);
    });

    global.fetch = originalFetch;
  });

  it('filters IndoorAirView by household profile and includes ozone & houseplant safety warnings', () => {
    render(<IndoorAirView reading={SAMPLE_DELHI} />);

    expect(screen.getByText(/Never use ozone generators/i)).toBeInTheDocument();
    expect(screen.getByText(/Houseplants do not clear severe winter PM2\.5 smog/i)).toBeInTheDocument();

    const noPurifierBtn = screen.getByRole('button', { name: 'Without Air Purifier' });
    fireEvent.click(noPurifierBtn);
    expect(screen.getByText(/Budget MERV-13 Box-Fan/i)).toBeInTheDocument();
  });

  it('switches FamilyProtectionView tabs and shows medical guidance', () => {
    render(<FamilyProtectionView reading={SAMPLE_DELHI} />);
    expect(screen.getByText(/When to Seek Professional Medical Assistance/i)).toBeInTheDocument();

    const workersTab = screen.getByRole('tab', { name: 'Outdoor Workers' });
    fireEvent.click(workersTab);
    expect(screen.getByText(/NIOSH-certified N95 or EN-149 FFP2 respirators/i)).toBeInTheDocument();
  });

  it('renders RoutinePlannerView with Morning, Afternoon, Evening, and Night baseline cards', () => {
    render(<RoutinePlannerView reading={SAMPLE_DELHI} profile={DEFAULT_TEST_PROFILE} />);
    expect(screen.getByRole('heading', { name: 'Morning' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Afternoon' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Evening' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Night' })).toBeInTheDocument();
  });

  it('navigates across all major views in App with skip-to-content accessibility link', async () => {
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => SAMPLE_DELHI,
    }) as unknown as typeof fetch;

    render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Skip to main content/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Community Action Hub' }));
    expect(screen.getByRole('heading', { name: 'Community Action Hub' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('heading', { name: /Settings & Privacy Controls/i })).toBeInTheDocument();

    global.fetch = originalFetch;
  });
});
