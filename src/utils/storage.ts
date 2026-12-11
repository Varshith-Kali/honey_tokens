const COMPLETED_KEY = 'honeytoken_lab_completed_lessons_v1';
const LAST_VISITED_KEY = 'honeytoken_lab_last_visited_v1';
const THEME_KEY = 'honeytoken_lab_theme_v1';

export interface LastVisitedRoute {
  lessonSlug: string;
  stepNumber: number;
  timestamp: number;
}

export function getCompletedLessons(): string[] {
  try {
    const raw = window.localStorage.getItem(COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markLessonCompleted(slug: string): string[] {
  const current = getCompletedLessons();
  if (current.includes(slug)) return current;
  const updated = [...current, slug];
  try {
    window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(updated));
  } catch {
    // Storage blocked or unavailable; silently ignore
  }
  return updated;
}

export function getLastVisited(): LastVisitedRoute | null {
  try {
    const raw = window.localStorage.getItem(LAST_VISITED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.lessonSlug === 'string' && typeof parsed.stepNumber === 'number') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function setLastVisited(lessonSlug: string, stepNumber: number): void {
  try {
    const payload: LastVisitedRoute = {
      lessonSlug,
      stepNumber,
      timestamp: Date.now(),
    };
    window.localStorage.setItem(LAST_VISITED_KEY, JSON.stringify(payload));
  } catch {
    // Storage blocked
  }
}

export function getStoredTheme(): 'light' | 'dark' | null {
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    if (val === 'light' || val === 'dark') return val;
    return null;
  } catch {
    return null;
  }
}

export function setStoredTheme(theme: 'light' | 'dark'): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage blocked
  }
}
