import { useEffect, useState } from 'react';
import type {
  AppSettings,
  NavigationSection,
  SessionMessage,
  UserLifestyleProfile,
} from './shared/types.ts';
import { AppShell } from './client/components/layout/AppShell.tsx';
import { DashboardView } from './client/components/features/DashboardView.tsx';
import { AssistantView } from './client/components/features/AssistantView.tsx';
import { RoutinePlannerView } from './client/components/features/RoutinePlannerView.tsx';
import { IndoorAirView } from './client/components/features/IndoorAirView.tsx';
import { SustainableAlternativesView } from './client/components/features/SustainableAlternativesView.tsx';
import { ImpactCalculatorView } from './client/components/features/ImpactCalculatorView.tsx';
import { FamilyProtectionView } from './client/components/features/FamilyProtectionView.tsx';
import { CommunityHubView } from './client/components/features/CommunityHubView.tsx';
import { SettingsView } from './client/components/features/SettingsView.tsx';
import { type SelectedLocation, useAirQuality } from './client/hooks/useAirQuality.ts';
import { usePersistedState } from './client/hooks/usePersistedState.ts';

const DEFAULT_SETTINGS: AppSettings = {
  preferDemoMode: false,
  aqiStandard: 'US_EPA',
  reducedMotion: false,
  highContrastFocus: false,
};

const DEFAULT_PROFILE: UserLifestyleProfile = {
  cityId: 'new-delhi',
  householdSize: 4,
  hasChildren: true,
  hasOlderAdults: false,
  hasRespiratorySensitivity: false,
  commuteMode: 'petrol_car',
  commuteDistanceKm: 18,
  outdoorHabits: 'Morning walk and school commute',
  indoorSetup: 'basic_ventilation',
  budgetTier: 'budget_conscious',
  householdNotes: '',
};

const DEFAULT_LOCATION: SelectedLocation = {
  cityId: 'new-delhi',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavigationSection>('dashboard');
  const [settings, setSettings, resetSettings] = usePersistedState<AppSettings>(
    'clearskies_settings',
    DEFAULT_SETTINGS
  );
  const [profile, setProfile, resetProfile] = usePersistedState<UserLifestyleProfile>(
    'clearskies_profile',
    DEFAULT_PROFILE
  );
  const [location, setLocation, resetLocation] = usePersistedState<SelectedLocation>(
    'clearskies_location',
    DEFAULT_LOCATION
  );
  const [sessionMessages, setSessionMessages] = useState<SessionMessage[]>([]);

  const { reading, loading, error, refresh } = useAirQuality(location, settings.preferDemoMode);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
  }, [settings.reducedMotion]);

  const handleSelectLocation = (nextLoc: SelectedLocation) => {
    setLocation(nextLoc);
    if (nextLoc.cityId) {
      setProfile((prev) => ({ ...prev, cityId: nextLoc.cityId! }));
    }
  };

  const handleResetAllData = () => {
    resetSettings();
    resetProfile();
    resetLocation();
    setSessionMessages([]);
    try {
      window.localStorage.removeItem('clearskies_community_progress');
    } catch {
      // Ignore storage errors
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <DashboardView
            reading={reading}
            loading={loading}
            error={error}
            aqiStandard={settings.aqiStandard}
            onRefresh={refresh}
            onSelectLocation={handleSelectLocation}
            onChangeAqiStandard={(std) => setSettings({ ...settings, aqiStandard: std })}
            onNavigate={setActiveSection}
          />
        );
      case 'assistant':
        return (
          <AssistantView
            reading={reading}
            profile={profile}
            onUpdateProfile={setProfile}
            messages={sessionMessages}
            onAddMessage={(msg) => setSessionMessages((prev) => [...prev, msg])}
            onClearMessages={() => setSessionMessages([])}
          />
        );
      case 'planner':
        return <RoutinePlannerView reading={reading} profile={profile} />;
      case 'indoor':
        return <IndoorAirView reading={reading} />;
      case 'alternatives':
        return <SustainableAlternativesView />;
      case 'calculator':
        return (
          <ImpactCalculatorView
            defaultCommuteMode={profile.commuteMode}
            defaultDistanceKm={profile.commuteDistanceKm}
          />
        );
      case 'family':
        return <FamilyProtectionView reading={reading} />;
      case 'community':
        return <CommunityHubView reading={reading} />;
      case 'settings':
        return (
          <SettingsView
            settings={settings}
            onUpdateSettings={setSettings}
            onResetAllData={handleResetAllData}
          />
        );
    }
  };

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      reading={reading}
    >
      {renderSection()}
    </AppShell>
  );
}
