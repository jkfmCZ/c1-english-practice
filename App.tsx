import React, { useState, useEffect } from 'react';
import { AppMode, ExamLevel, EXAM_LEVELS } from './types';
import { ThemeId, THEMES, THEME_LIST, applyThemeToDocument } from './themes';
import {
  getConfiguredModel,
  getCustomApiKey,
  hasApiKey,
  setCustomApiKey
} from './services/gemini';
import { WritingModule } from './components/WritingModule';
import { UseOfEnglishModule } from './components/UseOfEnglishModule';
import { ReadingModule } from './components/ReadingModule';
import { VocabModule } from './components/VocabModule';
import { QuickSession } from './components/QuickSession';

const LEVEL_STORAGE_KEY = 'exam_level';
const THEME_STORAGE_KEY = 'app_theme';

const getInitialLevel = (): ExamLevel => {
  try {
    const saved = window.localStorage.getItem(LEVEL_STORAGE_KEY);
    if (saved === 'B2' || saved === 'C1') return saved;
  } catch {
    // ignore
  }
  return 'C1';
};

const getInitialTheme = (): ThemeId => {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
    if (saved && saved in THEMES) return saved;
  } catch {
    // ignore
  }
  return 'indigo';
};

const App: React.FC = () => {
  // Login State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // App State
  const [mode, setMode] = useState<AppMode>(AppMode.DASHBOARD);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [level, setLevel] = useState<ExamLevel>(getInitialLevel);
  const [theme, setTheme] = useState<ThemeId>(getInitialTheme);

  // API Key Settings Modal State
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [apiKeySavedMsg, setApiKeySavedMsg] = useState('');

  const levelInfo = EXAM_LEVELS[level];

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LEVEL_STORAGE_KEY, level);
    } catch {
      // ignore
    }
  }, [level]);

  const openApiSettings = () => {
    setApiKeyInput(getCustomApiKey());
    setApiKeySavedMsg('');
    setApiModalOpen(true);
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomApiKey(apiKeyInput);
    setApiKeySavedMsg(
      apiKeyInput.trim()
        ? 'Custom Gemini API key saved for this browser!'
        : 'Cleared custom key. Using server .env key.'
    );
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    const env = (window as any).process?.env || {};

    // 1. Check legacy single user
    const singleUser = env.APP_USER;
    const singlePass = env.APP_PASS;
    if (singleUser && username === singleUser && password === singlePass) {
      setIsAuthenticated(true);
      setLoginError('');
      return;
    }

    // 2. Check multi-user list (format: "user1:pass1,user2:pass2")
    const usersList = env.APP_USERS || '';
    if (usersList) {
      const pairs = usersList.split(',');
      const match = pairs.some((pair: string) => {
        const parts = pair.split(':');
        if (parts.length < 2) return false;

        const u = parts[0].trim();
        const p = parts[1].trim();

        return u === username && p === password;
      });

      if (match) {
        setIsAuthenticated(true);
        setLoginError('');
        return;
      }
    }

    setLoginError('Invalid credentials');
  };

  const handleNavClick = (newMode: AppMode) => {
    setMode(newMode);
    setSidebarOpen(false);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center theme-page-bg p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border theme-card-border">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold theme-brand-gradient">Cambridge Master</h1>
            <p className="text-slate-500 mt-1 text-sm">B2 First &amp; C1 Advanced Prep</p>
          </div>

          {/* Quick Theme Picker on Login */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {THEME_LIST.map(palette => (
              <button
                key={palette.id}
                type="button"
                onClick={() => setTheme(palette.id)}
                title={palette.name}
                aria-label={`Select ${palette.name} theme`}
                className={`w-6 h-6 rounded-full transition-transform ${
                  theme === palette.id
                    ? 'scale-125 ring-2 ring-offset-2 ring-slate-400'
                    : 'opacity-75 hover:opacity-100 hover:scale-110'
                }`}
                style={{ backgroundColor: palette.swatch }}
              />
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none"
                placeholder="Enter username"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full p-3 bg-white text-slate-900 border border-slate-300 rounded-lg outline-none"
                placeholder="Enter password"
              />
            </div>
            {loginError && (
              <p className="text-red-500 text-sm text-center font-medium">{loginError}</p>
            )}
            <button
              type="submit"
              className="w-full theme-accent-bg text-white font-bold py-3 rounded-xl transition-all shadow-lg active:scale-95"
            >
              Access App
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row theme-page-bg text-slate-800 font-sans overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden theme-sidebar text-white p-4 flex justify-between items-center z-30 relative shadow-md">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold theme-text-gradient">Cambridge Master</h1>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-white">
            {level}
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 focus:outline-none text-white"
        >
          {sidebarOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-40 w-64 theme-sidebar text-white flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl
        md:relative md:translate-x-0 md:shadow-none
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
      >
        <div className="p-5 border-b theme-sidebar-border hidden md:block">
          <h1
            className="text-xl font-bold theme-text-gradient cursor-pointer"
            onClick={() => handleNavClick(AppMode.DASHBOARD)}
          >
            Cambridge Master
          </h1>
          <p className="text-xs theme-sidebar-muted mt-1">{levelInfo.examName}</p>
        </div>

        {/* Exam Level Switcher */}
        <div className="px-4 pt-4 pb-2 mt-14 md:mt-0">
          <div className="text-[11px] font-bold uppercase tracking-wider theme-sidebar-muted mb-2 px-1">
            Exam Level
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/25">
            {(['B2', 'C1'] as ExamLevel[]).map(lvl => {
              const active = level === lvl;
              return (
                <button
                  key={lvl}
                  onClick={() => setLevel(lvl)}
                  className={`py-2 px-2 rounded-lg text-xs font-bold transition-all ${
                    active
                      ? 'theme-accent-bg text-white shadow-md'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {lvl === 'B2' ? 'B2 First' : 'C1 Advanced'}
                </button>
              );
            })}
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <NavItem
            active={mode === AppMode.DASHBOARD}
            onClick={() => handleNavClick(AppMode.DASHBOARD)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
            }
            label="Dashboard"
          />
          <div className="pt-3 pb-1 px-2 text-[11px] font-bold theme-sidebar-muted uppercase tracking-wider">
            Study Modules
          </div>
          <NavItem
            active={mode === AppMode.USE_OF_ENGLISH}
            onClick={() => handleNavClick(AppMode.USE_OF_ENGLISH)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            }
            label="Use of English"
          />
          <NavItem
            active={mode === AppMode.READING}
            onClick={() => handleNavClick(AppMode.READING)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            }
            label="Reading"
          />
          <NavItem
            active={mode === AppMode.WRITING}
            onClick={() => handleNavClick(AppMode.WRITING)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            }
            label="Writing Coach"
          />
          <NavItem
            active={mode === AppMode.VOCABULARY}
            onClick={() => handleNavClick(AppMode.VOCABULARY)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.778 0-2.675-2.154-1.415-3.414l5-5A2 2 0 009 4h-.172z"
                />
              </svg>
            }
            label="Vocabulary"
          />

          <div className="pt-4 mt-3 border-t theme-sidebar-border">
            <button
              onClick={() => handleNavClick(AppMode.QUICK_DRILL)}
              className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${
                mode === AppMode.QUICK_DRILL
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                  : 'theme-sidebar-surface text-white/85 hover:text-white'
              }`}
            >
              <span className="p-1 bg-white/20 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </span>
              <span className="font-bold text-sm">Quick 20m Drill</span>
            </button>
          </div>

          {/* Color Palette Picker */}
          <div className="pt-4 mt-3 border-t theme-sidebar-border px-1">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider theme-sidebar-muted">
                Color Palette
              </span>
              <span className="text-[11px] text-white/75">{THEMES[theme].name}</span>
            </div>
            <div className="flex items-center justify-between gap-1.5">
              {THEME_LIST.map(palette => (
                <button
                  key={palette.id}
                  onClick={() => setTheme(palette.id)}
                  title={palette.name}
                  aria-label={`Switch to ${palette.name} color palette`}
                  className={`w-7 h-7 rounded-full transition-all border-2 ${
                    theme === palette.id
                      ? 'border-white scale-110 shadow-lg'
                      : 'border-white/20 opacity-80 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: palette.swatch }}
                />
              ))}
            </div>
          </div>
        </nav>

        <div className="p-4 border-t theme-sidebar-border text-xs theme-sidebar-muted space-y-2">
          <button
            onClick={openApiSettings}
            className="w-full py-2 px-3 rounded-lg theme-sidebar-surface text-white/90 hover:text-white flex items-center justify-center gap-2 font-medium transition-colors"
          >
            <span
              className={`w-2 h-2 rounded-full ${hasApiKey() ? 'bg-emerald-400' : 'bg-red-400'}`}
            />
            API Key Settings
          </button>
          <div className="text-center pt-1">
            Logged in as <span className="text-white font-medium">{username}</span>
            <button
              onClick={() => setIsAuthenticated(false)}
              className="block w-full mt-1.5 text-rose-300 hover:text-rose-200 font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-[calc(100vh-64px)] md:h-screen overflow-hidden relative">
        <div className="flex-1 overflow-hidden p-4 md:p-6 lg:p-8">
          {mode === AppMode.DASHBOARD && (
            <div className="max-w-5xl mx-auto space-y-8 pb-20 overflow-y-auto h-full">
              <div className="theme-gradient rounded-3xl p-7 md:p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <span className="inline-block text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full mb-3">
                      {levelInfo.examName} · {levelInfo.cefrLabel}
                    </span>
                    <h2 className="text-3xl font-bold mb-2">Welcome back, {username}!</h2>
                    <p className="opacity-95 max-w-xl text-sm md:text-base">
                      {levelInfo.dashboardTagline}
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        onClick={() => handleNavClick(AppMode.QUICK_DRILL)}
                        className="bg-white theme-accent-text px-6 py-3 rounded-xl font-bold hover:bg-white/90 transition-colors shadow-lg flex items-center gap-2"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        Start 20m {level} Session
                      </button>
                    </div>
                  </div>

                  {/* Quick Level Selector Card inside Hero */}
                  <div className="bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-4 min-w-[220px]">
                    <div className="text-xs font-bold uppercase tracking-wider opacity-85 mb-2">
                      Switch Exam Level
                    </div>
                    <div className="flex flex-col gap-2">
                      {(['B2', 'C1'] as ExamLevel[]).map(lvl => (
                        <button
                          key={lvl}
                          onClick={() => setLevel(lvl)}
                          className={`text-left px-3.5 py-2.5 rounded-xl transition-all text-sm font-bold flex items-center justify-between ${
                            level === lvl
                              ? 'bg-white theme-accent-text shadow-md'
                              : 'bg-white/10 text-white hover:bg-white/20'
                          }`}
                        >
                          <span>{EXAM_LEVELS[lvl].shortName}</span>
                          <span className="text-[11px] font-semibold opacity-75">
                            {lvl === 'B2' ? 'FCE' : 'CAE'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <DashboardCard
                  title="Use of English"
                  desc={`Parts 1–4 (${levelInfo.shortName}): cloze, word formation & ${levelInfo.keyWordRange} key word tasks`}
                  onClick={() => handleNavClick(AppMode.USE_OF_ENGLISH)}
                />
                <DashboardCard
                  title="Reading"
                  desc={
                    level === 'B2'
                      ? 'Parts 5–7: Multiple Choice, Gapped Sentences & Multiple Matching'
                      : 'Parts 5, 6 & 8: Multiple Choice, Gapped Paragraphs & Multiple Matching'
                  }
                  onClick={() => handleNavClick(AppMode.READING)}
                />
                <DashboardCard
                  title="Writing Coach"
                  desc={
                    level === 'B2'
                      ? '140–190 words: Essay, Article, Email/Letter, Report & Review'
                      : '220–260 words: Essay, Report, Proposal, Review & Letter'
                  }
                  onClick={() => handleNavClick(AppMode.WRITING)}
                />
                <DashboardCard
                  title="Vocabulary"
                  desc={`High-yield ${levelInfo.shortName} words, phrasal verbs, Czech translations & mnemonics`}
                  onClick={() => handleNavClick(AppMode.VOCABULARY)}
                />
              </div>
            </div>
          )}

          {mode === AppMode.USE_OF_ENGLISH && (
            <UseOfEnglishModule level={level} onOpenApiSettings={openApiSettings} />
          )}
          {mode === AppMode.READING && (
            <ReadingModule level={level} onOpenApiSettings={openApiSettings} />
          )}
          {mode === AppMode.WRITING && (
            <WritingModule level={level} onOpenApiSettings={openApiSettings} />
          )}
          {mode === AppMode.VOCABULARY && (
            <VocabModule level={level} onOpenApiSettings={openApiSettings} />
          )}
          {mode === AppMode.QUICK_DRILL && (
            <QuickSession
              level={level}
              onExit={() => setMode(AppMode.DASHBOARD)}
              onOpenApiSettings={openApiSettings}
            />
          )}
        </div>
      </main>

      {/* API Key Settings Modal */}
      {apiModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border theme-card-border w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">Gemini API Key Settings</h3>
              <button
                onClick={() => setApiModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Need a new AI token? Generate a free or paid key in{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="theme-accent-text font-semibold underline"
              >
                Google AI Studio
              </a>
              , then paste it into your <code className="bg-slate-100 px-1 rounded">.env</code> file
              or override it below for this browser.
            </p>

            <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1 text-slate-600">
              <div>
                Active model: <strong className="text-slate-800">{getConfiguredModel()}</strong>
              </div>
              <div>
                Key status:{' '}
                <strong className={hasApiKey() ? 'text-emerald-600' : 'text-red-600'}>
                  {getCustomApiKey()
                    ? 'Using custom browser key'
                    : hasApiKey()
                      ? 'Using server .env key'
                      : 'No API key configured'}
                </strong>
              </div>
            </div>

            <form onSubmit={handleSaveApiKey} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Browser Override API Key (optional)
                </label>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={e => setApiKeyInput(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-sm outline-none"
                />
              </div>
              {apiKeySavedMsg && (
                <p className="text-xs font-semibold text-emerald-600">{apiKeySavedMsg}</p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setApiKeyInput('');
                    setCustomApiKey('');
                    setApiKeySavedMsg('Cleared custom key.');
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Clear Override
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg theme-accent-bg text-white text-xs font-bold shadow"
                >
                  Save Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// UI Components
const NavItem: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${
      active
        ? 'theme-accent-bg text-white shadow-lg'
        : 'text-white/70 hover:bg-white/10 hover:text-white'
    }`}
  >
    <span className={`p-1 rounded-lg ${active ? 'bg-white/20' : ''}`}>{icon}</span>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const DashboardCard: React.FC<{
  title: string;
  desc: string;
  onClick: () => void;
}> = ({ title, desc, onClick }) => (
  <div
    onClick={onClick}
    className="bg-white p-6 rounded-2xl shadow-sm border theme-card-border hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group"
  >
    <div className="w-12 h-12 theme-gradient rounded-xl mb-4 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 5l7 7-7 7M5 5l7 7-7 7"
        />
      </svg>
    </div>
    <h3 className="text-lg font-bold text-slate-800 mb-1">{title}</h3>
    <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
  </div>
);

export default App;
