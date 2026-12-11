import { CourseModule, Lesson } from '../../types/course';
import { module1Lessons } from './module1';
import { module2Lessons } from './module2';
import { module3Lessons } from './module3';
import { module4Lessons } from './module4';

export const courseModules: CourseModule[] = [
  {
    id: 1,
    title: 'The Old Idea (1986 → 2015)',
    subtitle: 'How a classic 1986–2003 tripwire works like a marked vault key inside modern payment switches.',
    lessons: module1Lessons,
  },
  {
    id: 2,
    title: 'Why the AI Era Needs It',
    subtitle: 'How curious DevOps agents and prompt injection made an old security trap essential again.',
    lessons: module2Lessons,
  },
  {
    id: 3,
    title: 'AI-Era Upgrade: Stop on Read',
    subtitle: 'Turning passive alert-on-use canaries into 0ms pre-inference circuit breakers.',
    lessons: module3Lessons,
  },
  {
    id: 4,
    title: 'FinTech Design & Real Proof',
    subtitle: 'Beating truncation, subagent error echoing, and the 1,753-session Siren benchmark.',
    lessons: module4Lessons,
  },
];

export const allLessons: Lesson[] = courseModules.flatMap((m) => m.lessons);

export function getLessonBySlug(slug: string): Lesson | undefined {
  return allLessons.find((l) => l.slug === slug);
}

export function getAdjacentLessons(slug: string): { prev?: Lesson; next?: Lesson } {
  const index = allLessons.findIndex((l) => l.slug === slug);
  if (index === -1) return {};
  return {
    prev: index > 0 ? allLessons[index - 1] : undefined,
    next: index < allLessons.length - 1 ? allLessons[index + 1] : undefined,
  };
}
