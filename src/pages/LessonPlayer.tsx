import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Box,
  Bug,
  Check,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Gamepad2,
  KeyRound,
  Layers,
  Lightbulb,
  ListFilter,
  Scissors,
  Server,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  allLessons,
  courseModules,
  getAdjacentLessons,
  getLessonBySlug,
} from '../content/lessons';
import { FlowDiagram } from '../components/FlowDiagram';
import { AgentTerminal } from '../components/AgentTerminal';
import { TokenChip } from '../components/TokenChip';
import { LessonWidgets } from '../components/LessonWidgets';
import {
  getCompletedLessons,
  markLessonCompleted,
  setLastVisited,
} from '../utils/storage';

interface LessonPlayerProps {
  lessonSlug: string;
  stepNumber: number;
  searchQuery: string;
  onClearSearch?: () => void;
  onNavigate: (hash: string) => void;
}

/**
 * Renders inline `code` spans cleanly inside plain teaching sentences
 * without needing any unsafe HTML injection.
 */
function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono-code text-[0.88em] px-1.5 py-0.5 rounded bg-[#EFECE5] dark:bg-[#182030] text-[#14171F] dark:text-[#F3F5F8]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lessonSlug,
  stepNumber,
  searchQuery,
  onClearSearch,
  onNavigate,
}) => {
  const lesson = getLessonBySlug(lessonSlug) || allLessons[0];
  const totalSteps = lesson.steps.length;
  const clampedStep = Math.max(1, Math.min(stepNumber || 1, totalSteps));
  const currentStepData = lesson.steps[clampedStep - 1] || lesson.steps[0];
  const nextStepData =
    clampedStep < totalSteps ? lesson.steps[clampedStep] : null;

  const [completedSlugs, setCompletedSlugs] = useState<string[]>(() =>
    getCompletedLessons()
  );
  const [openModuleIds, setOpenModuleIds] = useState<Record<number, boolean>>(
    () => ({
      1: true,
      2: true,
      3: true,
      4: true,
    })
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const currentModule =
    courseModules.find((m) => m.id === lesson.moduleId) || courseModules[0];
  const lessonIndexInModule =
    currentModule.lessons.findIndex((l) => l.slug === lesson.slug) + 1;

  // Persist last visited step
  useEffect(() => {
    setLastVisited(lesson.slug, clampedStep);
  }, [lesson.slug, clampedStep]);

  // Reset playback state when switching lessons
  useEffect(() => {
    setIsAutoPlaying(false);
    setReplayKey((k) => k + 1);
  }, [lesson.slug]);

  // Lock background scroll when mobile drawer is open
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileDrawerOpen]);

  // Auto-play walkthrough timer
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setTimeout(() => {
      if (clampedStep < totalSteps) {
        onNavigate(`#/${lesson.slug}/${clampedStep + 1}`);
      } else {
        setIsAutoPlaying(false);
      }
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [isAutoPlaying, clampedStep, totalSteps, lesson.slug, onNavigate]);

  // Mark lesson completed when user reaches the final step
  useEffect(() => {
    if (clampedStep === totalSteps) {
      const updated = markLessonCompleted(lesson.slug);
      setCompletedSlugs(updated);
    }
  }, [clampedStep, totalSteps, lesson.slug]);

  // Keyboard shortcuts: ← → for steps, R for replay, Escape closes drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsAutoPlaying(false);
        if (clampedStep < totalSteps) {
          onNavigate(`#/${lesson.slug}/${clampedStep + 1}`);
        } else {
          const { next } = getAdjacentLessons(lesson.slug);
          if (next) onNavigate(`#/${next.slug}/1`);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsAutoPlaying(false);
        if (clampedStep > 1) {
          onNavigate(`#/${lesson.slug}/${clampedStep - 1}`);
        } else {
          const { prev } = getAdjacentLessons(lesson.slug);
          if (prev) onNavigate(`#/${prev.slug}/1`);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setReplayKey((k) => k + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clampedStep, totalSteps, lesson.slug, mobileDrawerOpen, onNavigate]);

  const { prev: prevLesson, next: nextLesson } = getAdjacentLessons(
    lesson.slug
  );

  const filteredModules = courseModules
    .map((m) => ({
      ...m,
      lessons: m.lessons.filter((l) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          l.title.toLowerCase().includes(q) ||
          l.oneLineDescription.toLowerCase().includes(q)
        );
      }),
    }))
    .filter((m) => m.lessons.length > 0);

  const handleMarkDone = () => {
    const updated = markLessonCompleted(lesson.slug);
    setCompletedSlugs(updated);
  };

  const handleGoPrev = () => {
    setIsAutoPlaying(false);
    if (clampedStep > 1) {
      onNavigate(`#/${lesson.slug}/${clampedStep - 1}`);
    } else if (prevLesson) {
      onNavigate(`#/${prevLesson.slug}/1`);
    }
  };

  const handleGoNext = () => {
    setIsAutoPlaying(false);
    if (nextStepData) {
      onNavigate(`#/${lesson.slug}/${clampedStep + 1}`);
    } else if (nextLesson) {
      handleMarkDone();
      onNavigate(`#/${nextLesson.slug}/1`);
    } else {
      handleMarkDone();
      onNavigate('#/game');
    }
  };

  const getStepPhaseLabel = () => {
    const statuses = Object.values(currentStepData.nodeStatuses || {});
    if (statuses.some((s) => s === 'blocked')) return 'Blocked';
    if (statuses.some((s) => s === 'alert')) return 'Tripwire Fired';
    if (clampedStep === 1) return 'Setup';
    if (clampedStep === totalSteps) return 'Takeaway';
    return 'In Motion';
  };

  const isPhaseAlert =
    getStepPhaseLabel() === 'Tripwire Fired' ||
    getStepPhaseLabel() === 'Blocked';

  const getLessonTopicIcon = (slug: string) => {
    switch (slug) {
      case 'what-is-a-honeytoken':
        return <KeyRound className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D97706] dark:text-[#FBBF24]" />;
      case 'types-of-bait':
        return <Layers className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0F766E] dark:text-[#2DD4BF]" />;
      case 'agents-and-sandboxes':
        return <Box className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0F766E] dark:text-[#2DD4BF]" />;
      case 'prompt-injection':
        return <Bug className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#E11D48] dark:text-[#FB7185]" />;
      case 'refusal-strings':
        return <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D97706] dark:text-[#FBBF24]" />;
      case 'kubernetes-case':
        return <Server className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#2563EB] dark:text-[#60A5FA]" />;
      case 'design-rules':
        return <Scissors className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D97706] dark:text-[#FBBF24]" />;
      case 'evidence':
        return <BarChart3 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0F766E] dark:text-[#2DD4BF]" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D97706]" />;
    }
  };

  const progressPercent = Math.round(
    (completedSlugs.length / allLessons.length) * 100
  );

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full select-none">
      {/* Sidebar Header */}
      <div className="px-4 py-3.5 border-b border-[#E2DDD2] dark:border-[#253046] flex items-center justify-between text-xs">
        <div className="flex flex-col">
          <span className="font-semibold text-[#14171F] dark:text-[#F3F5F8]">
            Course Outline
          </span>
          <span className="font-mono-code text-[10px] text-[#B45309] dark:text-[#FBBF24]">
            1986 → AI Era · FinTech
          </span>
        </div>
        <span className="font-mono-code text-[#525866] dark:text-[#9BA5B8]">
          {allLessons.length} lessons
        </span>
      </div>

      {/* Collapsible Module Tree */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5">
        {filteredModules.length === 0 && (
          <div className="text-xs text-[#5C584F] dark:text-[#9AA1AE] p-4 text-center space-y-2">
            <div>No lessons match &ldquo;{searchQuery}&rdquo;.</div>
            {onClearSearch && (
              <button
                type="button"
                onClick={onClearSearch}
                className="text-[#D97706] dark:text-[#FBBF24] font-medium hover:underline cursor-pointer"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {filteredModules.map((mod) => {
          const isOpen = openModuleIds[mod.id] ?? true;
          const completedInMod = mod.lessons.filter((l) =>
            completedSlugs.includes(l.slug)
          ).length;

          return (
            <div key={mod.id} className="space-y-1">
              <button
                type="button"
                onClick={() =>
                  setOpenModuleIds((prev) => ({ ...prev, [mod.id]: !isOpen }))
                }
                className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs font-semibold text-[#171614] dark:text-[#F2F0EB] hover:bg-[#EFECE5] dark:hover:bg-[#151922] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#5C584F]" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#5C584F]" />
                  )}
                  {isOpen ? (
                    <FolderOpen className="w-3.5 h-3.5 shrink-0 text-[#D97706] dark:text-[#F59E0B]" />
                  ) : (
                    <Folder className="w-3.5 h-3.5 shrink-0 text-[#D97706] dark:text-[#F59E0B]" />
                  )}
                  <span className="truncate">
                    {String(mod.id).padStart(2, '0')}. {mod.title}
                  </span>
                </span>
                <span className="font-mono-code text-[11px] text-[#5C584F] dark:text-[#9AA1AE] ml-1 shrink-0">
                  {completedInMod}/{mod.lessons.length}
                </span>
              </button>

              {isOpen && (
                <div className="ml-3.5 pl-2.5 border-l border-[#E3DED4] dark:border-[#272D3B] space-y-1">
                  {mod.lessons.map((item) => {
                    const isCurrent = item.slug === lesson.slug;
                    const isDone = completedSlugs.includes(item.slug);

                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => {
                          setMobileDrawerOpen(false);
                          onNavigate(`#/${item.slug}/1`);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-[13px] transition-all cursor-pointer flex items-start justify-between gap-2 ${
                          isCurrent
                            ? 'bg-white dark:bg-[#1B202C] text-[#14171F] dark:text-[#F3F5F8] font-semibold border border-[#14171F]/20 dark:border-[#F59E0B]/60 shadow-2xs'
                            : 'text-[#525866] dark:text-[#9BA5B8] hover:bg-[#EFECE5]/80 dark:hover:bg-[#151922] hover:text-[#14171F] dark:hover:text-[#F3F5F8]'
                        }`}
                      >
                        <span className="flex items-start gap-2 leading-snug">
                          {getLessonTopicIcon(item.slug)}
                          <span>{item.title}</span>
                        </span>
                        {isDone && (
                          <Check
                            className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5"
                            aria-label="Completed"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Playable Challenge Link */}
        <div className="pt-3 mt-2 border-t border-[#E2DDD2] dark:border-[#253046]">
          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(false);
              onNavigate('#/game');
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl border border-[#D97706]/40 honey-gradient-card hover:border-[#D97706] text-xs font-semibold text-[#14171F] dark:text-[#F3F5F8] flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24]" />
              <span>Spot the Real Key</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[#525866]" />
          </button>
        </div>
      </div>

      {/* Bottom Progress Bar */}
      <div className="p-3.5 border-t border-[#E2DDD2] dark:border-[#253046] bg-[#EFECE5]/50 dark:bg-[#121824] space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#525866] dark:text-[#9BA5B8]">
            Progress
          </span>
          <span className="font-mono-code font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            {completedSlugs.length} / {allLessons.length}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#E2DDD2] dark:bg-[#253046] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0F766E] dark:bg-[#14B8A6] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Adaptive Architectural Grid:
          - Mobile & Tablet (< lg): Single column with inline step explanation + sticky bottom thumb dock
          - Small Laptop (lg): 2 columns (fluid stage + 332px sticky teaching panel; drawer for outline)
          - Desktop (xl): 3 columns (248px outline + fluid stage + 352px sticky teaching panel)
          - Large Monitor & 4K TV (2xl+): 3 spacious columns (276px + fluid stage + 392px) */}
      <div className="max-w-[1800px] 2xl:max-w-[1960px] mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_332px] xl:grid-cols-[248px_minmax(0,1fr)_352px] 2xl:grid-cols-[276px_minmax(0,1fr)_392px] min-h-[calc(100vh-4rem)]">
        {/* COLUMN 1: Left Course Sidebar (Pinned on xl+, slide-over drawer below xl) */}
        <aside
          aria-label="Course modules sidebar"
          className="hidden xl:block border-r border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2] dark:bg-[#0B0F17]"
        >
          <div className="sticky top-16 h-[calc(100vh-4rem)]">
            {renderSidebarContent()}
          </div>
        </aside>

        {/* Mobile, Tablet & Small-Laptop Slide-Over Outline Drawer (< xl) */}
        <AnimatePresence>
          {mobileDrawerOpen && (
            <div className="fixed inset-0 z-50 xl:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-2xs"
                onClick={() => setMobileDrawerOpen(false)}
                aria-hidden="true"
              />
              <motion.div
                initial={{ x: -320 }}
                animate={{ x: 0 }}
                exit={{ x: -320 }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="relative z-10 w-80 max-w-[86vw] bg-[#F7F6F2] dark:bg-[#0B0F17] h-full shadow-2xl flex flex-col"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2DDD2] dark:border-[#253046]">
                  <span className="font-serif-display font-bold text-sm">
                    Course Outline
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close module drawer"
                    className="p-1.5 rounded-lg hover:bg-[#EFECE5] dark:hover:bg-[#182030] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  {renderSidebarContent()}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* COLUMN 2: Center Interactive Stage + Mobile Inline Explanation + Step Timeline + Playable Sandbox */}
        <main className="min-w-0 px-3.5 py-4 sm:px-6 sm:py-6 xl:px-7 space-y-5 sm:space-y-6 lg:border-r border-[#E2DDD2] dark:border-[#253046] bg-white/60 dark:bg-[#0B0F17]">
          {/* Lesson Title Header */}
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C584F] dark:text-[#9AA1AE]">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  className="xl:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#CFC7B8] dark:border-[#3A4254] bg-white dark:bg-[#151922] text-[#171614] dark:text-[#F2F0EB] font-semibold cursor-pointer shrink-0"
                >
                  <ListFilter className="w-3.5 h-3.5" />
                  <span>Lessons</span>
                </button>
                <span className="font-medium truncate">
                  {lesson.moduleTitle} · {lessonIndexInModule}/{currentModule.lessons.length}
                </span>
              </div>

              <div className="flex items-center gap-2 font-mono-code text-[11px] sm:text-[11.5px] shrink-0">
                <span>{lesson.readTimeMinutes} min</span>
                <span aria-hidden="true">·</span>
                <span>{totalSteps} steps</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl xl:text-[34px] font-serif-display font-bold tracking-tight text-[#14171F] dark:text-[#F3F5F8]">
              {lesson.title}
            </h1>
            <p className="text-[15px] sm:text-base text-[#525866] dark:text-[#9BA5B8] leading-relaxed max-w-2xl">
              {renderInlineCode(lesson.oneLineDescription)}
            </p>
          </div>

          {/* Hero 3D Isometric Interactive Visualizer */}
          <FlowDiagram
            lessonSlug={lesson.slug}
            nodes={lesson.nodes}
            edges={lesson.edges}
            allSteps={lesson.steps}
            activeNodes={currentStepData.activeNodes}
            nodeStatuses={currentStepData.nodeStatuses}
            activeEdge={currentStepData.activeEdge}
            inspector={currentStepData.inspector}
            stepTitle={currentStepData.title}
            tokenChip={currentStepData.tokenChip}
            replayKey={replayKey}
            onReplay={() => setReplayKey((k) => k + 1)}
            onSelectStep={(stepNum) => {
              setIsAutoPlaying(false);
              onNavigate(`#/${lesson.slug}/${stepNum}`);
            }}
            isAutoPlaying={isAutoPlaying}
            onToggleAutoPlay={() => {
              if (!isAutoPlaying && clampedStep >= totalSteps) {
                onNavigate(`#/${lesson.slug}/1`);
                setIsAutoPlaying(true);
              } else {
                setIsAutoPlaying((prev) => !prev);
              }
            }}
            stepNumber={clampedStep}
            totalSteps={totalSteps}
            ariaLabel={`${lesson.title} — Step ${clampedStep}: ${currentStepData.title}`}
          />

          {/* MOBILE & TABLET INLINE STEP EXPLANATION (< lg)
              Sits directly underneath the diagram so phone & tablet learners immediately read
              what the animation is showing without scrolling past interactive widgets. */}
          <section
            aria-label="Current step explanation"
            className="lg:hidden rounded-2xl border border-[#E3DED4] dark:border-[#272D3B] bg-[#F7F6F2] dark:bg-[#151922] p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono-code font-semibold text-[#5C584F] dark:text-[#9AA1AE]">
                Step {clampedStep} of {totalSteps}
              </span>
              <span
                className={`font-mono-code font-semibold ${
                  isPhaseAlert
                    ? 'text-[#E11D48] dark:text-[#FB7185]'
                    : 'text-[#0F766E] dark:text-[#2DD4BF]'
                }`}
              >
                {getStepPhaseLabel()}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`mobile-${lesson.slug}-${clampedStep}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.16 }}
                className="space-y-3"
              >
                <h2 className="text-xl sm:text-2xl font-serif-display font-bold leading-snug text-[#14171F] dark:text-[#F3F5F8]">
                  {currentStepData.title}
                </h2>

                <p className="text-[15.5px] sm:text-base leading-[1.7] text-[#222631] dark:text-[#DCE1EB]">
                  {renderInlineCode(currentStepData.caption)}
                </p>

                {currentStepData.tokenChip && (
                  <div className="pt-0.5">
                    <TokenChip
                      value={currentStepData.tokenChip.value}
                      tripped={currentStepData.tokenChip.tripped}
                      label={currentStepData.tokenChip.label}
                      size="sm"
                    />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Key Idea Callout */}
            <div className="p-4 rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#0B0F17] space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                <Lightbulb className="w-4 h-4 shrink-0" />
                <span>Key Idea</span>
              </div>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#222631] dark:text-[#DCE1EB]">
                {lesson.keyTakeaway}
              </p>
            </div>
          </section>

          {/* Clean Horizontal Step Timeline (Touch-swipeable on phones, connected track on sm+) */}
          <div className="pt-1 pb-1 space-y-2.5 sm:space-y-3">
            <div className="flex items-center justify-between text-xs text-[#5C584F] dark:text-[#9AA1AE]">
              <span className="font-semibold text-[#171614] dark:text-[#F2F0EB]">
                Lesson Steps
              </span>
              <span className="font-mono-code">
                Step {clampedStep} of {totalSteps}
              </span>
            </div>

            <div className="relative flex items-start justify-between gap-2 overflow-x-auto no-scrollbar pb-1">
              {lesson.steps.map((s, idx) => {
                const isCurrent = s.stepNumber === clampedStep;
                const isPassed = s.stepNumber < clampedStep;
                const statuses = Object.values(s.nodeStatuses || {});
                const isAlertStep = statuses.some(
                  (st) => st === 'alert' || st === 'blocked'
                );

                return (
                  <button
                    key={s.stepNumber}
                    type="button"
                    onClick={() => {
                      setIsAutoPlaying(false);
                      onNavigate(`#/${lesson.slug}/${s.stepNumber}`);
                    }}
                    aria-label={`Jump to step ${s.stepNumber}: ${s.title}`}
                    className="group flex-1 min-w-[78px] sm:min-w-[92px] flex flex-col items-center text-center gap-1.5 sm:gap-2 cursor-pointer relative"
                  >
                    {idx < lesson.steps.length - 1 && (
                      <div
                        className={`hidden sm:block absolute top-4 left-1/2 w-full h-[2px] -z-0 transition-colors ${
                          isPassed
                            ? 'bg-[#0F766E]'
                            : 'bg-[#E3DED4] dark:bg-[#272D3B]'
                        }`}
                      />
                    )}

                    <span
                      className={`relative z-10 w-8 h-8 rounded-full font-mono-code text-xs font-bold inline-flex items-center justify-center border-2 transition-transform group-hover:scale-105 ${
                        isCurrent
                          ? isAlertStep
                            ? 'bg-[#E11D48] text-white border-[#171614] shadow-[0_2px_0_#171614]'
                            : 'bg-[#D6E7C4] dark:bg-[#F59E0B] text-[#171614] border-[#171614] shadow-[0_2px_0_#171614]'
                          : isPassed
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-white dark:bg-[#151922] text-[#5C584F] dark:text-[#9AA1AE] border-[#CFC7B8] dark:border-[#3A4254]'
                      }`}
                    >
                      {isPassed ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        s.stepNumber
                      )}
                    </span>

                    <span
                      className={`text-[11px] sm:text-xs leading-snug line-clamp-2 max-w-[128px] sm:max-w-[140px] ${
                        isCurrent
                          ? 'font-semibold text-[#171614] dark:text-[#F2F0EB]'
                          : 'text-[#5C584F] dark:text-[#9AA1AE]'
                      }`}
                    >
                      {s.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Terminal (when active step runs shell commands) */}
          {currentStepData.terminalLines && (
            <AgentTerminal
              key={`${lesson.slug}-${clampedStep}-${replayKey}`}
              lines={currentStepData.terminalLines}
              autoPlay={true}
              compact={true}
            />
          )}

          {/* Hands-on Interactive Playground Widget */}
          {lesson.widgetType && (
            <section
              aria-label="Interactive concept exercise"
              className="pt-2 border-t border-[#E3DED4] dark:border-[#272D3B]"
            >
              <LessonWidgets widgetType={lesson.widgetType} />
            </section>
          )}

          {/* Mobile/Tablet disclaimer note at bottom of lesson content */}
          <p className="lg:hidden pt-2 text-[11px] leading-relaxed text-[#5C584F] dark:text-[#9AA1AE]">
            Diagrams and numbers are teaching examples. For production, threat-model your own environment.
          </p>
        </main>

        {/* COLUMN 3: Desktop, Laptop & TV Sticky Right Teaching Panel (lg+) */}
        <aside
          aria-label="Step explanation and controls"
          className="hidden lg:flex flex-col bg-[#F7F6F2] dark:bg-[#0B0F17]"
        >
          <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto px-5 py-6 xl:px-6 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              {/* Unboxed Step Meta */}
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-code font-semibold text-[#5C584F] dark:text-[#9AA1AE]">
                  Step {clampedStep} of {totalSteps}
                </span>
                <span
                  className={`font-mono-code font-semibold ${
                    isPhaseAlert
                      ? 'text-[#E11D48] dark:text-[#FB7185]'
                      : 'text-[#0F766E] dark:text-[#2DD4BF]'
                  }`}
                >
                  {getStepPhaseLabel()}
                </span>
              </div>

              {/* Smoothly Animated Step Explanation */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${lesson.slug}-${clampedStep}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-4"
                >
                  <h2 className="text-2xl xl:text-[26px] font-serif-display font-bold leading-snug text-[#14171F] dark:text-[#F3F5F8]">
                    {currentStepData.title}
                  </h2>

                  <p className="text-[15.5px] xl:text-base leading-[1.7] text-[#222631] dark:text-[#DCE1EB]">
                    {renderInlineCode(currentStepData.caption)}
                  </p>

                  {currentStepData.tokenChip && (
                    <div className="pt-1">
                      <TokenChip
                        value={currentStepData.tokenChip.value}
                        tripped={currentStepData.tokenChip.tripped}
                        label={currentStepData.tokenChip.label}
                        size="sm"
                      />
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Calm Key Idea Callout */}
              <div className="p-4 rounded-xl border border-[#E2DDD2] dark:border-[#253046] bg-white dark:bg-[#121824] space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span>Key Idea</span>
                </div>
                <p className="text-[14.5px] leading-relaxed text-[#222631] dark:text-[#DCE1EB]">
                  {lesson.keyTakeaway}
                </p>
              </div>

              {/* Primary Back / Next Step Controls */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleGoPrev}
                    disabled={clampedStep <= 1 && !prevLesson}
                    aria-label="Go to previous step"
                    className="px-4 py-2.5 rounded-xl border border-[#CFC7B8] dark:border-[#3A4254] bg-white dark:bg-[#151922] text-xs font-semibold text-[#171614] dark:text-[#F2F0EB] hover:border-[#171614] dark:hover:border-[#F2F0EB] disabled:opacity-35 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  {nextStepData ? (
                    <button
                      type="button"
                      onClick={handleGoNext}
                      aria-label={`Next step: ${nextStepData.title}`}
                      className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#171614] bg-[#C9E2B3] hover:bg-[#BBE09B] text-[#171614] text-xs font-bold shadow-[0_2px_0_#171614] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-2 min-w-0"
                    >
                      <span className="truncate">Next: {nextStepData.title}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  ) : nextLesson ? (
                    <button
                      type="button"
                      onClick={handleGoNext}
                      className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#171614] bg-[#F59E0B] hover:bg-[#FBBF24] text-[#171614] text-xs font-bold shadow-[0_2px_0_#171614] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-2 min-w-0"
                    >
                      <span className="truncate">
                        Next Lesson: {nextLesson.title}
                      </span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleGoNext}
                      className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#171614] bg-[#F59E0B] hover:bg-[#FBBF24] text-[#171614] text-xs font-bold shadow-[0_2px_0_#171614] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-2 min-w-0"
                    >
                      <span className="truncate">Play Spot the Real Key</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </div>

                <div className="text-center font-mono-code text-[11px] text-[#5C584F] dark:text-[#9AA1AE]">
                  ← → step · R replay · / search
                </div>
              </div>
            </div>

            {/* Clean Step Checklist & Honesty Note */}
            <div className="pt-5 border-t border-[#E3DED4] dark:border-[#272D3B] space-y-3">
              <div className="text-xs font-semibold text-[#171614] dark:text-[#F2F0EB]">
                What you&apos;ll learn
              </div>
              <ul className="space-y-2">
                {lesson.steps.map((s) => {
                  const checked = s.stepNumber <= clampedStep;
                  return (
                    <li key={s.stepNumber}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAutoPlaying(false);
                          onNavigate(`#/${lesson.slug}/${s.stepNumber}`);
                        }}
                        className="w-full text-left flex items-start gap-2.5 text-xs text-[#5C584F] dark:text-[#9AA1AE] hover:text-[#171614] dark:hover:text-[#F2F0EB] transition-colors cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-3.5 h-3.5 rounded-xs border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#0F766E] border-[#0F766E] text-white'
                              : 'border-[#CFC7B8] dark:border-[#3A4254]'
                          }`}
                        >
                          {checked && <Check className="w-2.5 h-2.5" />}
                        </span>
                        <span
                          className={
                            checked
                              ? 'text-[#171614] dark:text-[#F2F0EB] font-medium'
                              : ''
                          }
                        >
                          {s.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="pt-3 text-[11.5px] leading-relaxed text-[#5C584F] dark:text-[#9AA1AE] border-t border-[#E3DED4]/70 dark:border-[#272D3B]">
                Diagrams and numbers are teaching examples. For production, threat-model your own environment.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* MOBILE & TABLET STICKY BOTTOM THUMB DOCK (< lg)
          Always-reachable Back / Next controls while watching the diagram on phones & tablets */}
      <div className="no-print fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-[#E2DDD2] dark:border-[#253046] bg-[#F7F6F2]/95 dark:bg-[#0B0F17]/95 backdrop-blur-md px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
        <div className="max-w-2xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleGoPrev}
            disabled={clampedStep <= 1 && !prevLesson}
            aria-label="Previous step"
            className="px-3.5 py-2.5 rounded-xl border border-[#CFC7B8] dark:border-[#3A4254] bg-white dark:bg-[#121824] text-xs font-semibold text-[#14171F] dark:text-[#F3F5F8] disabled:opacity-35 transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <div className="hidden sm:flex flex-col items-center px-2 shrink-0">
            <span className="font-mono-code text-[11px] font-semibold text-[#5C584F] dark:text-[#9AA1AE]">
              {clampedStep} / {totalSteps}
            </span>
          </div>

          <button
            type="button"
            onClick={handleGoNext}
            className={`flex-1 px-4 py-2.5 rounded-xl border-2 border-[#171614] text-[#171614] text-xs font-bold shadow-[0_2px_0_#171614] active:translate-y-0.5 transition-all cursor-pointer flex items-center justify-between gap-2 min-w-0 ${
              nextStepData
                ? 'bg-[#C9E2B3] hover:bg-[#BBE09B]'
                : 'bg-[#F59E0B] hover:bg-[#FBBF24]'
            }`}
          >
            <span className="truncate">
              {nextStepData
                ? `Next: ${nextStepData.title}`
                : nextLesson
                ? `Next Lesson: ${nextLesson.title}`
                : 'Play Spot the Real Key'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </>
  );
};
