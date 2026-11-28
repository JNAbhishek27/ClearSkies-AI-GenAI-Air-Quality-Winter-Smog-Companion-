import { useState, type ReactNode } from 'react';
import {
  Activity,
  Bot,
  Calculator,
  CalendarClock,
  Home,
  Leaf,
  Menu,
  Settings,
  Shield,
  Users,
  Wind,
  X,
} from 'lucide-react';
import type { AirQualityReading, NavigationSection } from '../../../shared/types.ts';
import { SeverityIndicator } from '../common/SeverityIndicator.tsx';

interface NavItem {
  id: NavigationSection;
  label: string;
  icon: typeof Home;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home Dashboard', icon: Home },
  { id: 'assistant', label: 'AI Clean-Air Assistant', icon: Bot },
  { id: 'planner', label: 'Daily Routine Planner', icon: CalendarClock },
  { id: 'indoor', label: 'Indoor Air Optimizer', icon: Wind },
  { id: 'alternatives', label: 'Sustainable Alternatives', icon: Leaf },
  { id: 'calculator', label: 'Impact Calculator', icon: Calculator },
  { id: 'family', label: 'Family Protection', icon: Shield },
  { id: 'community', label: 'Community Action Hub', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface AppShellProps {
  activeSection: NavigationSection;
  onSelectSection: (section: NavigationSection) => void;
  reading: AirQualityReading;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onSelectSection,
  reading,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (section: NavigationSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary Sidebar"
        className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:bg-slate-900 lg:text-slate-100 lg:sticky lg:top-0 lg:h-screen"
      >
        <div className="flex h-16 items-center border-b border-slate-800 px-5">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="text-left text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            ClearSkies AI
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full min-h-[42px] items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-teal-700 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 p-4">
          <div className="rounded-lg bg-slate-800/80 p-3 text-xs text-slate-300">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-white truncate">{reading.cityName}</span>
              <span className="font-mono tabular-nums text-teal-300 font-semibold">
                AQI {reading.usAqi}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {reading.isLive ? 'Live Open-Meteo Feed' : 'Demo Sample Dataset'}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (Clean 3-zone contract, <= 56px mobile height) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="text-base font-bold tracking-tight text-slate-900 lg:hidden whitespace-nowrap shrink-0">
              ClearSkies AI
            </span>
            <span className="hidden lg:inline text-sm font-semibold text-slate-700 truncate">
              {activeNavLabel}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-3 text-xs text-slate-600 shrink-0">
            <Activity className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-slate-900 whitespace-nowrap">
              {reading.cityName}
            </span>
            <span className="font-mono tabular-nums whitespace-nowrap">
              AQI {reading.usAqi}
            </span>
            <SeverityIndicator severity={reading.severity} />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('assistant')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Ask AI</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile Navigation">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="relative flex w-72 max-w-[85vw] flex-col bg-slate-900 text-slate-100 shadow-xl">
              <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4">
                <span className="text-base font-bold text-white whitespace-nowrap">
                  ClearSkies AI
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Mobile primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex w-full min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-teal-700 text-white'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
