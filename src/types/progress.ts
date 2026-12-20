import type { ExamAttemptSummary } from './exam';

/**
 * Supported UI color themes (default: `'dark'`).
 */
export type ThemeMode = 'dark' | 'light';

/**
 * Self-assessed flashcard recall level for spaced-repetition filtering.
 */
export type FlashcardConfidence = 'again' | 'good' | 'mastered';

/**
 * Versioned client-side user progress schema persisted in `localStorage`.
 */
export interface UserProgress {
  version: number;
  completedSections: string[];
  completedLabs: string[];
  bookmarkedQuestions: string[];
  missedQuestionIds: string[];
  examHistory: ExamAttemptSummary[];
  subnetStats: {
    attempted: number;
    correct: number;
    bestStreak: number;
    currentStreak: number;
  };
  flashcardStates: Record<
    string,
    {
      confidence: FlashcardConfidence;
      reviewCount: number;
      lastReviewedAt: string;
    }
  >;
  studyStreakDays: number;
  lastActiveDate: string;
}
