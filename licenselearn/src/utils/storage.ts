import { PlayerProgress } from '../types';

const STORAGE_KEY = 'licenselearn_progress_v1';

export function createDefaultProgress(): PlayerProgress {
  return {
    playerName: 'Learner Driver',
    vehiclePreference: 'both',
    stateId: 'national-default',
    totalXP: 0,
    totalPoints: 0,
    questionsAttempted: 0,
    correctAnswers: 0,
    categoryStats: {},
    levels: {
      1: { completed: false, bestScore: 0, attempts: 0, bestXP: 0 },
      2: { completed: false, bestScore: 0, attempts: 0, bestXP: 0 },
      3: { completed: false, bestScore: 0, attempts: 0, bestXP: 0 },
      4: { completed: false, bestScore: 0, attempts: 0, bestXP: 0 },
    },
    examHistory: [],
    bestExamScore: 0,
    achievements: [],
    perfectPracticeAchieved: false,
    sound: {
      muted: false,
      volume: 0.55,
    },
    examConfig: {
      numQuestions: 20,
      durationMinutes: 20,
      passPercent: 70,
      stateId: 'national-default',
    },
    unlockAllPreview: false,
    currentStreak: 0,
    bestStreak: 0,
  };
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      levels: {
        1: { ...defaults.levels[1], ...(parsed.levels?.[1] ?? {}) },
        2: { ...defaults.levels[2], ...(parsed.levels?.[2] ?? {}) },
        3: { ...defaults.levels[3], ...(parsed.levels?.[3] ?? {}) },
        4: { ...defaults.levels[4], ...(parsed.levels?.[4] ?? {}) },
      },
      sound: { ...defaults.sound, ...(parsed.sound ?? {}) },
      examConfig: { ...defaults.examConfig, ...(parsed.examConfig ?? {}) },
      categoryStats: parsed.categoryStats ?? {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function parseProgressBackup(raw: string): PlayerProgress | null {
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.totalXP !== 'number' || !parsed.levels) {
      return null;
    }
    const defaults = createDefaultProgress();
    return {
      ...defaults,
      ...parsed,
      levels: {
        1: { ...defaults.levels[1], ...(parsed.levels?.[1] ?? {}) },
        2: { ...defaults.levels[2], ...(parsed.levels?.[2] ?? {}) },
        3: { ...defaults.levels[3], ...(parsed.levels?.[3] ?? {}) },
        4: { ...defaults.levels[4], ...(parsed.levels?.[4] ?? {}) },
      },
      sound: { ...defaults.sound, ...(parsed.sound ?? {}) },
      examConfig: { ...defaults.examConfig, ...(parsed.examConfig ?? {}) },
      categoryStats: parsed.categoryStats ?? {},
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    };
  } catch {
    return null;
  }
}

export function isLevelUnlocked(progress: PlayerProgress, level: 1 | 2 | 3 | 4): boolean {
  if (level === 1) return true;
  if (progress.unlockAllPreview) return true;
  if (level === 2) return progress.levels[1].completed;
  if (level === 3) return progress.levels[2].completed;
  if (level === 4) return progress.levels[3].completed;
  return false;
}

export function getAccuracy(progress: PlayerProgress): number {
  if (progress.questionsAttempted === 0) return 0;
  return Math.round((progress.correctAnswers / progress.questionsAttempted) * 100);
}

export function getDriverRank(xp: number): { title: string; nextXP: number; progressPct: number } {
  if (xp < 150) return { title: 'New Learner', nextXP: 150, progressPct: Math.round((xp / 150) * 100) };
  if (xp < 400) return { title: 'Sign Spotter', nextXP: 400, progressPct: Math.round(((xp - 150) / 250) * 100) };
  if (xp < 800) return { title: 'Road Scholar', nextXP: 800, progressPct: Math.round(((xp - 400) / 400) * 100) };
  if (xp < 1300) return { title: 'Defensive Driver', nextXP: 1300, progressPct: Math.round(((xp - 800) / 500) * 100) };
  return { title: 'LicenseLearn Champion', nextXP: 1300, progressPct: 100 };
}

export function evaluateAchievements(progress: PlayerProgress): string[] {
  const earned = new Set(progress.achievements);
  if (progress.levels[1].completed && progress.levels[1].bestScore >= 80) {
    earned.add('traffic-sign-master');
  }
  if (progress.levels[2].completed && progress.levels[2].bestScore >= 80) {
    earned.add('road-rules-expert');
  }
  if (progress.levels[3].completed && progress.levels[3].bestScore >= 80) {
    earned.add('safe-driving-champion');
  }
  if (
    progress.perfectPracticeAchieved ||
    progress.levels[1].bestScore === 100 ||
    progress.levels[2].bestScore === 100 ||
    progress.levels[3].bestScore === 100 ||
    progress.bestExamScore === 100
  ) {
    earned.add('perfect-practice');
  }
  if (progress.levels[4].completed) {
    earned.add('rto-ready');
  }
  if (
    progress.levels[1].completed &&
    progress.levels[2].completed &&
    progress.levels[3].completed &&
    progress.levels[4].completed
  ) {
    earned.add('licenselearn-champion');
  }
  return Array.from(earned);
}
