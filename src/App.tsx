/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Gamepad2, Moon, Search, Sun, X } from 'lucide-react';
import { LogoMark } from './components/LogoMark';
import { LessonPlayer } from './pages/LessonPlayer';
import { SpotRealKeyGame } from './components/SpotRealKeyGame';
import { allLessons, getLessonBySlug } from './content/lessons';
import { getLastVisited, getStoredTheme, setStoredTheme } from './utils/storage';

type ParsedRoute =
  | { page: 'lesson'; slug: string; step: number }
  | { page: 'game' };

function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();

  if (!cleaned) {
    const last = getLastVisited();
    if (last && getLessonBySlug(last.lessonSlug)) {
      return {
        page: 'lesson',
        slug: last.lessonSlug,
        step: last.stepNumber || 1,
      };
    }
    return {
      page: 'lesson',
      slug: allLessons[0].slug,
      step: 1,
    };
  }

  const parts = cleaned.split('/').filter(Boolean);
  const first = parts[0]?.toLowerCase();

  if (first === 'game' || first === 'playground') {
    return { page: 'game' };
  }

  const matchedLesson = getLessonBySlug(first);
  if (matchedLesson) {
    const stepNum = parseInt(parts[1] || '1', 10);
    return {
      page: 'lesson',
      slug: matchedLesson.slug,
      step: Number.isNaN(stepNum) ? 1 : stepNum,
    };
  }

  return {
    page: 'lesson',
    slug: allLessons[0].slug,
    step: 1,
  };
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    parseHashRoute(window.location.hash)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [desktopSearchFocused, setDesktopSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = getStoredTheme();
    if (stored) return stored;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const rootEl = document.documentElement;
    if (theme === 'dark') {
      rootEl.classList.add('dark');
    } else {
      rootEl.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Close desktop search dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setDesktopSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  // Focus mobile search input when expanded
  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  // Global "/" shortcut to focus top search bar
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Escape') {
          (e.target as HTMLElement).blur();
          setDesktopSearchFocused(false);
          setMobileSearchOpen(false);
        }
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        if (window.innerWidth < 1024) {
          setMobileSearchOpen(true);
        } else {
          searchInputRef.current?.focus();
          setDesktopSearchFocused(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (targetHash: string) => {
    if (window.location.hash === targetHash) {
      setRoute(parseHashRoute(targetHash));
    } else {
      window.location.hash = targetHash;
    }
  };

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    setStoredTheme(next);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const matchingLessons = searchQuery.trim()
    ? allLessons.filter((l) => {
        const q = searchQuery.toLowerCase();
        return (
          l.title.toLowerCase().includes(q) ||
          l.oneLineDescription.toLowerCase().includes(q) ||
          l.moduleTitle.toLowerCase().includes(q)
        );
      })
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#14171F] dark:bg-[#0B0F17] dark:text-[#F3F5F8] transition-colors duration-150">
      {/* Symmetrical 3-Column Modern Header:
          Left: Brand lockup | Center: Segmented Nav (Course / Spot the Real Key) | Right: Search + Theme */}
      <header className="no-print sticky top-0 z-40 border-b border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2]/92 dark:bg-[#0B0F17]/92 backdrop-blur-md">
        <div className="max-w-[1800px] 2xl:max-w-[1960px] mx-auto h-14 sm:h-16 px-3 sm:px-6 grid grid-cols-[auto_1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          {/* LEFT: Brand Lockup */}
          <div className="justify-self-start flex items-center min-w-0">
            <a
              href="#/what-is-a-honeytoken/1"
              onClick={(e) => {
                e.preventDefault();
                navigate('#/what-is-a-honeytoken/1');
              }}
              className="group inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0"
            >
              <LogoMark size={24} />
              <span className="text-[15px] sm:text-lg font-serif-display font-bold tracking-tight text-[#14171F] dark:text-[#F3F5F8] group-hover:text-[#B45309] dark:group-hover:text-[#FBBF24] transition-colors">
                Honeytokens
              </span>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-mono-code font-semibold tracking-wide bg-[#F59E0B]/12 dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FBBF24] border border-[#D97706]/25">
                AI Era
              </span>
            </a>
          </div>

          {/* CENTER: Crisp Segmented Primary Navigation */}
          <nav
            aria-label="Primary navigation"
            className="justify-self-center inline-flex items-center p-1 rounded-xl bg-[#EFECE5] dark:bg-[#121824] border border-[#E2DDD2] dark:border-[#253046]"
          >
            <a
              href="#/what-is-a-honeytoken/1"
              onClick={(e) => {
                e.preventDefault();
                navigate('#/what-is-a-honeytoken/1');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all ${
                route.page === 'lesson'
                  ? 'bg-white dark:bg-[#1E293B] text-[#14171F] dark:text-[#F3F5F8] shadow-2xs ring-1 ring-[#14171F]/8 dark:ring-white/10'
                  : 'text-[#525866] dark:text-[#9BA5B8] hover:text-[#14171F] dark:hover:text-[#F3F5F8]'
              }`}
            >
              <BookOpen
                className={`hidden sm:block w-3.5 h-3.5 ${
                  route.page === 'lesson'
                    ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                    : 'text-[#525866] dark:text-[#9BA5B8]'
                }`}
              />
              <span>Course</span>
            </a>

            <a
              href="#/game"
              onClick={(e) => {
                e.preventDefault();
                navigate('#/game');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold whitespace-nowrap transition-all ${
                route.page === 'game'
                  ? 'bg-white dark:bg-[#1E293B] text-[#14171F] dark:text-[#F3F5F8] shadow-2xs ring-1 ring-[#D97706]/30 dark:ring-[#F59E0B]/35'
                  : 'text-[#525866] dark:text-[#9BA5B8] hover:text-[#14171F] dark:hover:text-[#F3F5F8]'
              }`}
            >
              <Gamepad2
                className={`hidden sm:block w-3.5 h-3.5 ${
                  route.page === 'game'
                    ? 'text-[#D97706] dark:text-[#FBBF24]'
                    : 'text-[#D97706]/80 dark:text-[#FBBF24]/80'
                }`}
              />
              <span className="hidden sm:inline">Spot the Real Key</span>
              <span className="sm:hidden">Game</span>
            </a>
          </nav>

          {/* RIGHT: Search Utility + Theme Toggle */}
          <div className="justify-self-end flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop Search with Instant Jump Dropdown (lg+) */}
            <div ref={searchContainerRef} className="hidden lg:block relative w-52 xl:w-64">
              <Search
                className="w-3.5 h-3.5 text-[#525866] dark:text-[#9BA5B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onFocus={() => setDesktopSearchFocused(true)}
                onChange={(e) => {
                  handleSearchChange(e.target.value);
                  setDesktopSearchFocused(true);
                }}
                placeholder="Search lessons..."
                aria-label="Search lessons"
                className="w-full pl-8 pr-8 py-1.5 text-xs rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#121824] text-[#14171F] dark:text-[#F3F5F8] placeholder:text-[#7A8294] focus:outline-none focus:border-[#D97706] dark:focus:border-[#F59E0B] transition-colors"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525866] dark:text-[#9BA5B8] hover:text-[#14171F] dark:hover:text-[#F3F5F8] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono-code font-semibold rounded border border-[#E2DDD2] dark:border-[#253046] text-[#525866] dark:text-[#9BA5B8] bg-[#F7F6F2] dark:bg-[#0B0F17]">
                  /
                </kbd>
              )}

              {/* Instant Desktop Search Results Dropdown */}
              {desktopSearchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-2 w-80 max-h-80 overflow-y-auto rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#121824] shadow-xl divide-y divide-[#E2DDD2]/70 dark:divide-[#253046] z-50">
                  {matchingLessons.length === 0 ? (
                    <div className="px-3.5 py-3 text-xs text-[#525866] dark:text-[#9BA5B8]">
                      No lessons match &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    matchingLessons.map((item) => (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => {
                          navigate(`#/${item.slug}/1`);
                          setDesktopSearchFocused(false);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-[#F7F6F2] dark:hover:bg-[#182030] transition-colors cursor-pointer"
                      >
                        <div className="text-[10px] font-mono-code font-semibold text-[#B45309] dark:text-[#FBBF24]">
                          {item.moduleTitle}
                        </div>
                        <div className="text-xs font-semibold text-[#14171F] dark:text-[#F3F5F8] mt-0.5">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#525866] dark:text-[#9BA5B8] line-clamp-1 mt-0.5">
                          {item.oneLineDescription}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Compact Search Trigger (< lg) */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen((o) => !o)}
              aria-label={mobileSearchOpen ? 'Close search' : 'Search lessons'}
              aria-expanded={mobileSearchOpen}
              className="lg:hidden p-2 rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#121824] text-[#14171F] dark:text-[#F3F5F8] hover:border-[#D97706] dark:hover:border-[#F59E0B] transition-colors cursor-pointer"
            >
              {mobileSearchOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Switch to dark theme'
                  : 'Switch to light theme'
              }
              className="p-2 rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#121824] text-[#14171F] dark:text-[#F3F5F8] hover:border-[#D97706] dark:hover:border-[#F59E0B] transition-colors cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4 text-[#F59E0B]" />
              )}
            </button>
          </div>
        </div>

        {/* Slide-down Search Panel (< lg) with instant lesson jumps */}
        {mobileSearchOpen && (
          <div className="lg:hidden border-t border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2] dark:bg-[#0B0F17] px-3 sm:px-6 py-2.5 space-y-2">
            <div className="relative max-w-xl mx-auto">
              <Search
                className="w-3.5 h-3.5 text-[#525866] dark:text-[#9BA5B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={mobileSearchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search any lesson or topic..."
                aria-label="Search lessons"
                className="w-full pl-8 pr-8 py-2 text-xs rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#121824] text-[#14171F] dark:text-[#F3F5F8] placeholder:text-[#7A8294] focus:outline-none focus:border-[#D97706] dark:focus:border-[#F59E0B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#525866] dark:text-[#9BA5B8] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {searchQuery.trim() && (
              <div className="max-w-xl mx-auto max-h-56 overflow-y-auto rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#121824] divide-y divide-[#E2DDD2]/70 dark:divide-[#253046]">
                {matchingLessons.length === 0 ? (
                  <div className="px-3.5 py-2.5 text-xs text-[#525866] dark:text-[#9BA5B8]">
                    No lessons match &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  matchingLessons.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => {
                        navigate(`#/${item.slug}/1`);
                        setMobileSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#F7F6F2] dark:hover:bg-[#182030] cursor-pointer"
                    >
                      <div className="text-[10px] font-mono-code font-semibold text-[#B45309] dark:text-[#FBBF24]">
                        {item.moduleTitle}
                      </div>
                      <div className="text-xs font-semibold text-[#14171F] dark:text-[#F3F5F8] mt-0.5">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#525866] dark:text-[#9BA5B8] line-clamp-1 mt-0.5">
                        {item.oneLineDescription}
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <div className="flex-1">
        {route.page === 'lesson' ? (
          <LessonPlayer
            lessonSlug={route.slug}
            stepNumber={route.step}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            onNavigate={navigate}
          />
        ) : (
          <div className="px-3 sm:px-6 pb-8">
            <SpotRealKeyGame
              standalone={true}
              onBackToCourse={() => navigate('#/what-is-a-honeytoken/1')}
            />
          </div>
        )}
      </div>

      {/* Refined Footer (adds bottom clearance on mobile/tablet when lesson step dock is active) */}
      <footer
        className={`no-print border-t border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2]/80 dark:bg-[#0B0F17]/80 backdrop-blur-sm py-5 px-4 sm:px-6 text-xs text-[#525866] dark:text-[#9BA5B8] ${
          route.page === 'lesson' ? 'pb-20 lg:pb-5' : ''
        }`}
      >
        <div className="max-w-[1800px] 2xl:max-w-[1960px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <a
              href="#/what-is-a-honeytoken/1"
              onClick={(e) => {
                e.preventDefault();
                navigate('#/what-is-a-honeytoken/1');
              }}
              className="inline-flex items-center gap-2 group"
            >
              <LogoMark size={18} />
              <span className="font-serif-display font-bold text-sm text-[#14171F] dark:text-[#F3F5F8] group-hover:text-[#B45309] dark:group-hover:text-[#FBBF24] transition-colors">
                Honeytokens
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono-code font-semibold tracking-wide bg-[#F59E0B]/12 dark:bg-[#F59E0B]/15 text-[#B45309] dark:text-[#FBBF24] border border-[#D97706]/25">
                AI Era
              </span>
            </a>

            <span className="hidden sm:inline-block h-3.5 w-px bg-[#E2DDD2] dark:bg-[#253046]" aria-hidden="true" />

            <span className="text-[#525866] dark:text-[#9BA5B8]">
              Built by{' '}
              <span className="font-semibold text-[#14171F] dark:text-[#F3F5F8]">
                Varshith Puli
              </span>
            </span>
          </div>

          <nav aria-label="Footer navigation" className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('#/what-is-a-honeytoken/1')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2DDD2] dark:border-[#253046] bg-white/70 dark:bg-[#121824] text-[#525866] dark:text-[#9BA5B8] hover:text-[#14171F] dark:hover:text-[#F3F5F8] hover:border-[#0F766E]/40 dark:hover:border-[#2DD4BF]/40 transition-colors cursor-pointer font-medium"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>8 Lessons</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('#/game')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2DDD2] dark:border-[#253046] bg-white/70 dark:bg-[#121824] text-[#525866] dark:text-[#9BA5B8] hover:text-[#14171F] dark:hover:text-[#F3F5F8] hover:border-[#D97706]/40 dark:hover:border-[#F59E0B]/40 transition-colors cursor-pointer font-medium"
            >
              <Gamepad2 className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
              <span>Spot the Real Key</span>
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
