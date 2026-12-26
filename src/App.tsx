import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  Compass,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logoutGoogle,
} from './services/firebaseAuth';
import { addDays } from './utils/numerology';
import {
  JONATHAN_PROFILE,
  StoredProfile,
  computeFullProfile,
} from './utils/profileEngine';
import { TodayView } from './components/TodayView';
import { ForecastView } from './components/ForecastView';
import { ProfileSubTab, ProfileView } from './components/ProfileView';
import { TradingView } from './components/TradingView';
import { DriveView } from './components/DriveView';
import { GuideIaWidget } from './components/GuideIaWidget';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';

type AppTab = 'today' | 'forecast' | 'profile' | 'trading' | 'drive';

const PROFILES_STORAGE_KEY = 'boussole_profiles';

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'today', label: 'Aujourd’hui', icon: Compass },
  { id: 'forecast', label: 'Prévisions', icon: CalendarDays },
  { id: 'profile', label: 'Profil', icon: User },
  { id: 'trading', label: 'Trading', icon: ShieldCheck },
  { id: 'drive', label: 'Bibliothèque', icon: BookOpen },
];

export default function App() {
  const todayDate = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [selectedDate, setSelectedDate] = useState<Date>(todayDate);
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('numerology');

  // Multi-profile local state (Jonathan default + user-added profiles persisted locally)
  const [extraProfiles, setExtraProfiles] = useState<StoredProfile[]>(() => {
    try {
      const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredProfile[];
        if (Array.isArray(parsed)) {
          return parsed.filter((p) => p && p.id && p.id !== 'jonathan' && p.fullName && p.birthDate);
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [activeProfileId, setActiveProfileId] = useState<string>('jonathan');

  useEffect(() => {
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(extraProfiles));
    } catch {
      // ignore storage errors
    }
  }, [extraProfiles]);

  const computedProfiles = useMemo(() => {
    const allStored = [JONATHAN_PROFILE, ...extraProfiles];
    return allStored.map((p) => computeFullProfile(p, todayDate));
  }, [extraProfiles, todayDate]);

  const activeProfile = useMemo(
    () =>
      computedProfiles.find((p) => p.raw.id === activeProfileId) ??
      computedProfiles[0],
    [computedProfiles, activeProfileId]
  );

  const handleAddProfile = (profile: Omit<StoredProfile, 'id'>) => {
    const newId = `profile_${Date.now()}`;
    const nextProfile: StoredProfile = {
      ...profile,
      id: newId,
      isDefault: false,
    };
    setExtraProfiles((prev) => [...prev, nextProfile]);
    setActiveProfileId(newId);
  };

  const handleDeleteProfile = (id: string) => {
    if (id === 'jonathan') return;
    setExtraProfiles((prev) => prev.filter((p) => p.id !== id));
    if (activeProfileId === id) {
      setActiveProfileId('jonathan');
    }
  };

  // Dual theme state: Anthracite & Gold Dark Mode by default unless saved as 'light'
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('boussole_theme');
      if (saved === 'light') return false;
      return true;
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', darkMode ? '#0F1115' : '#FAF9F6');
    }
    try {
      localStorage.setItem('boussole_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
    try {
      window.BoussoleNative?.onThemeChanged?.(darkMode);
    } catch {
      // ignore bridge errors
    }
  }, [darkMode]);

  useEffect(() => {
    window.BoussoleHandleBack = () => {
      const closeGuideBtn = document.querySelector<HTMLButtonElement>(
        '[data-boussole-close-guide="true"]'
      );
      if (closeGuideBtn) {
        closeGuideBtn.click();
        return true;
      }
      if (activeTab !== 'today') {
        setActiveTab('today');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (selectedDate.getTime() !== todayDate.getTime()) {
        setSelectedDate(todayDate);
        return true;
      }
      return false;
    };
    return () => {
      delete window.BoussoleHandleBack;
    };
  }, [activeTab, selectedDate, todayDate]);

  // Google Drive auth state (in-memory token only)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [driveUser, setDriveUser] = useState<FirebaseUser | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setDriveUser(signedInUser);
        setDriveToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setDriveUser(null);
        setDriveToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, []);

  const handleGoogleLogin = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    try {
      const result = await googleSignIn();
      setDriveUser(result.user);
      setDriveToken(result.accessToken);
      setNeedsAuth(false);
    } catch {
      setAuthNotice('Connexion annulée ou bloquée. Veuillez autoriser les fenêtres contextuelles puis réessayer.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await logoutGoogle();
    setDriveUser(null);
    setDriveToken(null);
    setNeedsAuth(true);
  };

  const handleAuthExpired = () => {
    clearAccessToken();
    setDriveToken(null);
    setNeedsAuth(true);
  };

  const jumpToTomorrow = () => {
    setSelectedDate(addDays(todayDate, 1));
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProfileSection = (sub: ProfileSubTab) => {
    setProfileSubTab(sub);
    switchTab('profile');
  };

  const openDossierTarget = (id: string) => {
    if (id === 'd1') {
      openProfileSection('numerology');
    } else if (id === 'd2') {
      openProfileSection('astrology');
    } else if (id === 'd3') {
      openProfileSection('palmistry');
    } else if (id === 'd4') {
      switchTab('trading');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)] transition-colors duration-200 flex flex-col">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#FAF9F6]/90 dark:bg-[#0F1115]/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              setSelectedDate(todayDate);
              switchTab('today');
            }}
            className="font-display text-xl font-medium tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0 flex items-baseline gap-1.5"
          >
            <span>Boussole</span>
            <span className="text-xs font-sans font-medium text-[#8F6D22] dark:text-[#C9A24D]">
              · Jonathan
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-7" aria-label="Navigation principale">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#8F6D22] dark:text-[#C9A24D] font-semibold'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#C9A24D]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={jumpToTomorrow}
            className="min-h-[38px] px-4 rounded-xl bg-[#C9A24D] text-[#0F1115] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            Rapport demain
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-28 md:pb-14">
        {/* Workspace Utility Row: Profile Summary + Light / Dark Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-zinc-200/70 dark:border-white/[0.08]">
          <div className="text-xs text-zinc-500 dark:text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {activeProfile.raw.usageName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#8F6D22] dark:text-[#C9A24D] font-medium tabular-nums">
              Chemin {activeProfile.lifePathDisplay}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {activeProfile.raw.isDefault
                ? 'Bélier / Vierge / Sagittaire · Rat de Bois'
                : `${activeProfile.westernSign.name} · ${activeProfile.chineseAnimal.name} de ${activeProfile.chineseElement}`}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <div
              role="group"
              aria-label="Choisir le thème d’affichage"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-white/[0.05] shrink-0"
            >
              <button
                type="button"
                onClick={() => setDarkMode(false)}
                aria-pressed={!darkMode}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  !darkMode
                    ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>Clair</span>
              </button>
              <button
                type="button"
                onClick={() => setDarkMode(true)}
                aria-pressed={darkMode}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  darkMode
                    ? 'bg-[#C9A24D] text-[#0F1115] font-semibold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                <span>Sombre</span>
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'today' && (
          <TodayView
            selectedDate={selectedDate}
            todayDate={todayDate}
            onSelectDate={setSelectedDate}
            onOpenTrading={() => switchTab('trading')}
            onOpenForecast={() => switchTab('forecast')}
            onOpenProfile={openProfileSection}
          />
        )}

        {activeTab === 'forecast' && (
          <ForecastView
            todayDate={todayDate}
            birthConstant={activeProfile.birthConstant}
            profileName={activeProfile.raw.usageName}
            onInspectDate={(date) => {
              setSelectedDate(date);
              switchTab('today');
            }}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            activeSubTab={profileSubTab}
            onChangeSubTab={setProfileSubTab}
            profiles={computedProfiles}
            activeProfile={activeProfile}
            onSelectProfile={setActiveProfileId}
            onAddProfile={handleAddProfile}
            onDeleteProfile={handleDeleteProfile}
            todayDate={todayDate}
          />
        )}

        {activeTab === 'trading' && (
          <TradingView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
        )}

        {activeTab === 'drive' && (
          <DriveView
            user={driveUser}
            token={driveToken}
            isCheckingAuth={isCheckingAuth}
            needsAuth={needsAuth}
            isSigningIn={isSigningIn}
            authNotice={authNotice}
            onSignIn={handleGoogleLogin}
            onSignOut={handleGoogleLogout}
            onAuthExpired={handleAuthExpired}
            onOpenDossierTarget={openDossierTarget}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-zinc-200/80 dark:border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span>
            Jonathan Joseph Brochu · 12 avril 1984 · Outil symbolique et introspectif
          </span>
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 hover:text-[#8F6D22] dark:hover:text-[#C9A24D] transition-colors"
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}</span>
          </button>
        </div>
      </footer>

      {/* Offline Indicator */}
      <OfflineIndicator />

      {/* Floating Personal Guide IA */}
      <GuideIaWidget
        activeProfile={activeProfile}
        selectedDate={selectedDate}
        todayDate={todayDate}
      />

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navigation mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#FAF9F6]/95 dark:bg-[#0F1115]/95 backdrop-blur-md border-t border-zinc-200/80 dark:border-white/[0.08] grid grid-cols-5 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                active
                  ? 'text-[#8F6D22] dark:text-[#C9A24D]'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.7} />
              <span className="text-[10px] font-medium tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
