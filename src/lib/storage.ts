import type {
  DomainId,
  ExamAttemptSummary,
  FlashcardConfidence,
  MockExamMode,
  UserProgress,
} from '../types';
import { ALL_DOMAIN_IDS } from './domains';

export const PROGRESS_STORAGE_KEY = 'ccna-mastery-progress-v1';
export const PROGRESS_SCHEMA_VERSION = 1;
export const THEME_STORAGE_KEY = 'ccna-mastery-theme';

const VALID_CONFIDENCES: ReadonlySet<FlashcardConfidence> = new Set([
  'again',
  'good',
  'mastered',
]);

const VALID_EXAM_MODES: ReadonlySet<MockExamMode> = new Set(['exam', 'tutor']);

export type ImportProgressResult =
  | { ok: true; data: UserProgress }
  | { ok: false; error: string };

/**
 * Formats a local calendar date key (`YYYY-MM-DD`) used for study streak tracking.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Creates a clean initial `UserProgress` state matching schema version 1.
 */
export function createDefaultProgress(
  today: string = getLocalDateKey(),
): UserProgress {
  return {
    version: PROGRESS_SCHEMA_VERSION,
    completedSections: [],
    completedLabs: [],
    bookmarkedQuestions: [],
    missedQuestionIds: [],
    examHistory: [],
    subnetStats: {
      attempted: 0,
      correct: 0,
      bestStreak: 0,
      currentStreak: 0,
    },
    flashcardStates: {},
    studyStreakDays: 0,
    lastActiveDate: today,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isValidDomainBreakdown(
  value: unknown,
): value is Record<DomainId, { correct: number; total: number }> {
  if (!isRecord(value)) {
    return false;
  }

  for (const domainId of ALL_DOMAIN_IDS) {
    const entry = value[String(domainId)];
    if (!isRecord(entry)) {
      return false;
    }
    if (
      !isNonNegativeNumber(entry.correct) ||
      !isNonNegativeNumber(entry.total) ||
      entry.correct > entry.total
    ) {
      return false;
    }
  }

  return true;
}

function isValidExamAttemptSummary(value: unknown): value is ExamAttemptSummary {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'string' &&
    typeof value.completedAt === 'string' &&
    typeof value.mode === 'string' &&
    VALID_EXAM_MODES.has(value.mode as MockExamMode) &&
    isNonNegativeNumber(value.totalQuestions) &&
    isNonNegativeNumber(value.correctCount) &&
    value.correctCount <= value.totalQuestions &&
    isNonNegativeNumber(value.scaledScore) &&
    typeof value.passed === 'boolean' &&
    isNonNegativeNumber(value.durationSec) &&
    isValidDomainBreakdown(value.domainBreakdown) &&
    isStringArray(value.missedQuestionIds)
  );
}

function isValidFlashcardStates(
  value: unknown,
): value is UserProgress['flashcardStates'] {
  if (!isRecord(value)) {
    return false;
  }

  for (const state of Object.values(value)) {
    if (!isRecord(state)) {
      return false;
    }
    if (
      typeof state.confidence !== 'string' ||
      !VALID_CONFIDENCES.has(state.confidence as FlashcardConfidence) ||
      !isNonNegativeNumber(state.reviewCount) ||
      typeof state.lastReviewedAt !== 'string'
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Strictly validates an unknown parsed JSON payload against the `UserProgress` v1 contract.
 * Returns a clean cloned `UserProgress` object when valid, or `null` otherwise.
 */
export function validateUserProgress(value: unknown): UserProgress | null {
  if (!isRecord(value)) {
    return null;
  }

  if (value.version !== PROGRESS_SCHEMA_VERSION) {
    return null;
  }

  if (
    !isStringArray(value.completedSections) ||
    !isStringArray(value.completedLabs) ||
    !isStringArray(value.bookmarkedQuestions) ||
    !isStringArray(value.missedQuestionIds)
  ) {
    return null;
  }

  if (
    !Array.isArray(value.examHistory) ||
    !value.examHistory.every(isValidExamAttemptSummary)
  ) {
    return null;
  }

  if (!isRecord(value.subnetStats)) {
    return null;
  }

  const { attempted, correct, bestStreak, currentStreak } = value.subnetStats;
  if (
    !isNonNegativeNumber(attempted) ||
    !isNonNegativeNumber(correct) ||
    correct > attempted ||
    !isNonNegativeNumber(bestStreak) ||
    !isNonNegativeNumber(currentStreak)
  ) {
    return null;
  }

  if (!isValidFlashcardStates(value.flashcardStates)) {
    return null;
  }

  if (
    !isNonNegativeNumber(value.studyStreakDays) ||
    typeof value.lastActiveDate !== 'string'
  ) {
    return null;
  }

  const normalizedFlashcards: UserProgress['flashcardStates'] = {};
  for (const [cardId, state] of Object.entries(value.flashcardStates)) {
    normalizedFlashcards[cardId] = {
      confidence: state.confidence,
      reviewCount: state.reviewCount,
      lastReviewedAt: state.lastReviewedAt,
    };
  }

  return {
    version: PROGRESS_SCHEMA_VERSION,
    completedSections: [...value.completedSections],
    completedLabs: [...value.completedLabs],
    bookmarkedQuestions: [...value.bookmarkedQuestions],
    missedQuestionIds: [...value.missedQuestionIds],
    examHistory: value.examHistory.map((attempt) => ({
      ...attempt,
      domainBreakdown: {
        1: { ...attempt.domainBreakdown[1] },
        2: { ...attempt.domainBreakdown[2] },
        3: { ...attempt.domainBreakdown[3] },
        4: { ...attempt.domainBreakdown[4] },
        5: { ...attempt.domainBreakdown[5] },
        6: { ...attempt.domainBreakdown[6] },
      },
      missedQuestionIds: [...attempt.missedQuestionIds],
    })),
    subnetStats: {
      attempted,
      correct,
      bestStreak,
      currentStreak,
    },
    flashcardStates: normalizedFlashcards,
    studyStreakDays: value.studyStreakDays,
    lastActiveDate: value.lastActiveDate,
  };
}

/**
 * Safely reads and validates persisted user progress from `localStorage`.
 * Falls back to a clean default object if storage is unavailable or corrupted.
 */
export function loadProgress(): UserProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return createDefaultProgress();
    }
    const parsed: unknown = JSON.parse(raw);
    const validated = validateUserProgress(parsed);
    return validated ?? createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

/**
 * Persists `UserProgress` to `localStorage`. Returns `false` if storage quota/access fails.
 */
export function saveProgress(progress: UserProgress): boolean {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

/**
 * Resets stored progress in `localStorage` and returns a fresh default `UserProgress`.
 */
export function clearProgress(): UserProgress {
  const fresh = createDefaultProgress();
  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return fresh;
}

/**
 * Serializes user progress into a pretty-printed JSON backup string.
 */
export function exportProgressJson(progress: UserProgress = loadProgress()): string {
  return JSON.stringify(progress, null, 2);
}

/**
 * Parses and strictly validates a JSON backup string, saving it to `localStorage` on success.
 * Never throws on malformed or incompatible JSON input.
 */
export function importProgressJson(raw: string): ImportProgressResult {
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return {
      ok: false,
      error: 'ไฟล์สำรองข้อมูลว่างเปล่า กรุณาวางข้อมูล JSON ที่ถูกต้อง',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: 'รูปแบบ JSON ไม่ถูกต้อง ไม่สามารถอ่านข้อมูลสำรองได้',
    };
  }

  const validated = validateUserProgress(parsed);
  if (!validated) {
    return {
      ok: false,
      error:
        'โครงสร้างข้อมูลไม่ตรงกับ CCNA Mastery Hub schema v1 กรุณาตรวจสอบไฟล์สำรองอีกครั้ง',
    };
  }

  saveProgress(validated);
  return { ok: true, data: validated };
}
