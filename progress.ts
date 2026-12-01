import type { Grade } from './curriculum';

export type ChapterStat = {
  attempts: number;
  correct: number;
  wrong: number;
  lastAttemptAt: string;
  completedAt?: string;
};

export type ProgressEvent = {
  id: string;
  date: string;
  chapterKey: string;
  chapterTitle: string;
  gradeId: 7 | 8 | 9;
  isCorrect: boolean;
  completedCount: number;
  accuracy: number;
};

export type StudentProgress = {
  studentName: string;
  parentPin: string | null;
  completedKeys: string[];
  chapterStats: Record<string, ChapterStat>;
  history: ProgressEvent[];
};

const STORAGE_KEY = 'salarmath_progress_v1';

export function createInitialProgress(): StudentProgress {
  return {
    studentName: 'دانش‌آموز',
    parentPin: null,
    completedKeys: [],
    chapterStats: {},
    history: [],
  };
}

export function loadProgress(): StudentProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    return {
      studentName: typeof parsed.studentName === 'string' && parsed.studentName.trim() ? parsed.studentName : 'دانش‌آموز',
      parentPin: typeof parsed.parentPin === 'string' && parsed.parentPin.length === 4 ? parsed.parentPin : null,
      completedKeys: Array.isArray(parsed.completedKeys) ? parsed.completedKeys : [],
      chapterStats: parsed.chapterStats && typeof parsed.chapterStats === 'object' ? parsed.chapterStats : {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: StudentProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProgress(): StudentProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

export function recordQuizAttempt(
  current: StudentProgress,
  gradeId: 7 | 8 | 9,
  chapterTitle: string,
  isCorrect: boolean,
): StudentProgress {
  const key = `${gradeId}-${chapterTitle}`;
  const now = new Date().toISOString();
  const prevStat = current.chapterStats[key] ?? {
    attempts: 0,
    correct: 0,
    wrong: 0,
    lastAttemptAt: now,
  };

  const nextStat: ChapterStat = {
    attempts: prevStat.attempts + 1,
    correct: prevStat.correct + (isCorrect ? 1 : 0),
    wrong: prevStat.wrong + (isCorrect ? 0 : 1),
    lastAttemptAt: now,
    completedAt: prevStat.completedAt ?? (isCorrect ? now : undefined),
  };

  const nextCompleted = isCorrect && !current.completedKeys.includes(key)
    ? [...current.completedKeys, key]
    : current.completedKeys;

  const nextStats = {
    ...current.chapterStats,
    [key]: nextStat,
  };

  const totals = Object.values(nextStats).reduce(
    (acc, stat) => ({
      attempts: acc.attempts + stat.attempts,
      correct: acc.correct + stat.correct,
    }),
    { attempts: 0, correct: 0 },
  );

  const accuracy = totals.attempts > 0 ? Math.round((totals.correct / totals.attempts) * 100) : 0;

  const nextEvent: ProgressEvent = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: now,
    chapterKey: key,
    chapterTitle,
    gradeId,
    isCorrect,
    completedCount: nextCompleted.length,
    accuracy,
  };

  const next: StudentProgress = {
    ...current,
    completedKeys: nextCompleted,
    chapterStats: nextStats,
    history: [...current.history, nextEvent].slice(-40),
  };

  saveProgress(next);
  return next;
}

export function getProgressSummary(progress: StudentProgress, grades: Grade[]) {
  const totalChapters = grades.reduce((sum, g) => sum + g.chapters.length, 0);
  const completedCount = progress.completedKeys.length;
  const completionPercent = totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0;

  const statsValues = Object.values(progress.chapterStats);
  const totalAttempts = statsValues.reduce((sum, s) => sum + s.attempts, 0);
  const totalCorrect = statsValues.reduce((sum, s) => sum + s.correct, 0);
  const totalWrong = statsValues.reduce((sum, s) => sum + s.wrong, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  return {
    totalChapters,
    completedCount,
    completionPercent,
    totalAttempts,
    totalCorrect,
    totalWrong,
    accuracy,
  };
}
