import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  ExamAttemptSummary,
  FlashcardConfidence,
  UserProgress,
} from '../types';
import {
  clearProgress,
  exportProgressJson,
  getLocalDateKey,
  importProgressJson,
  loadProgress,
  saveProgress,
  type ImportProgressResult,
} from '../lib/storage';

interface ProgressContextValue {
  progress: UserProgress;
  toggleSectionCompleted: (sectionId: string) => void;
  markLabCompleted: (labId: string) => void;
  toggleBookmarkedQuestion: (questionId: string) => void;
  recordExamAttempt: (summary: ExamAttemptSummary) => void;
  removeMissedQuestion: (questionId: string) => void;
  recordSubnetResult: (isCorrect: boolean) => void;
  setFlashcardConfidence: (
    cardId: string,
    confidence: FlashcardConfidence,
  ) => void;
  exportProgress: () => string;
  importProgress: (rawJson: string) => ImportProgressResult;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function computeUpdatedStreak(
  prev: UserProgress,
  today: string = getLocalDateKey(),
): Pick<UserProgress, 'studyStreakDays' | 'lastActiveDate'> {
  if (prev.studyStreakDays === 0) {
    return { studyStreakDays: 1, lastActiveDate: today };
  }

  if (prev.lastActiveDate === today) {
    return {
      studyStreakDays: prev.studyStreakDays,
      lastActiveDate: prev.lastActiveDate,
    };
  }

  const prevDate = new Date(`${prev.lastActiveDate}T00:00:00`);
  const todayDate = new Date(`${today}T00:00:00`);
  const diffDays = Math.round(
    (todayDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 1) {
    return {
      studyStreakDays: prev.studyStreakDays + 1,
      lastActiveDate: today,
    };
  }

  return { studyStreakDays: 1, lastActiveDate: today };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  const updateProgress = useCallback(
    (updater: (prev: UserProgress) => UserProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveProgress(next);
        return next;
      });
    },
    [],
  );

  const toggleSectionCompleted = useCallback(
    (sectionId: string) => {
      updateProgress((prev) => {
        const exists = prev.completedSections.includes(sectionId);
        const completedSections = exists
          ? prev.completedSections.filter((id) => id !== sectionId)
          : [...prev.completedSections, sectionId];
        return {
          ...prev,
          ...computeUpdatedStreak(prev),
          completedSections,
        };
      });
    },
    [updateProgress],
  );

  const markLabCompleted = useCallback(
    (labId: string) => {
      updateProgress((prev) => {
        if (prev.completedLabs.includes(labId)) {
          return {
            ...prev,
            ...computeUpdatedStreak(prev),
          };
        }
        return {
          ...prev,
          ...computeUpdatedStreak(prev),
          completedLabs: [...prev.completedLabs, labId],
        };
      });
    },
    [updateProgress],
  );

  const toggleBookmarkedQuestion = useCallback(
    (questionId: string) => {
      updateProgress((prev) => {
        const exists = prev.bookmarkedQuestions.includes(questionId);
        const bookmarkedQuestions = exists
          ? prev.bookmarkedQuestions.filter((id) => id !== questionId)
          : [...prev.bookmarkedQuestions, questionId];
        return {
          ...prev,
          bookmarkedQuestions,
        };
      });
    },
    [updateProgress],
  );

  const recordExamAttempt = useCallback(
    (summary: ExamAttemptSummary) => {
      updateProgress((prev) => {
        const mergedMissed = Array.from(
          new Set([...prev.missedQuestionIds, ...summary.missedQuestionIds]),
        );
        return {
          ...prev,
          ...computeUpdatedStreak(prev),
          examHistory: [summary, ...prev.examHistory],
          missedQuestionIds: mergedMissed,
        };
      });
    },
    [updateProgress],
  );

  const removeMissedQuestion = useCallback(
    (questionId: string) => {
      updateProgress((prev) => ({
        ...prev,
        missedQuestionIds: prev.missedQuestionIds.filter(
          (id) => id !== questionId,
        ),
      }));
    },
    [updateProgress],
  );

  const recordSubnetResult = useCallback(
    (isCorrect: boolean) => {
      updateProgress((prev) => {
        const nextCurrentStreak = isCorrect
          ? prev.subnetStats.currentStreak + 1
          : 0;
        const nextBestStreak = Math.max(
          prev.subnetStats.bestStreak,
          nextCurrentStreak,
        );
        return {
          ...prev,
          ...computeUpdatedStreak(prev),
          subnetStats: {
            attempted: prev.subnetStats.attempted + 1,
            correct: prev.subnetStats.correct + (isCorrect ? 1 : 0),
            bestStreak: nextBestStreak,
            currentStreak: nextCurrentStreak,
          },
        };
      });
    },
    [updateProgress],
  );

  const setFlashcardConfidence = useCallback(
    (cardId: string, confidence: FlashcardConfidence) => {
      updateProgress((prev) => {
        const existing = prev.flashcardStates[cardId];
        return {
          ...prev,
          ...computeUpdatedStreak(prev),
          flashcardStates: {
            ...prev.flashcardStates,
            [cardId]: {
              confidence,
              reviewCount: (existing?.reviewCount ?? 0) + 1,
              lastReviewedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [updateProgress],
  );

  const exportProgress = useCallback(
    () => exportProgressJson(progress),
    [progress],
  );

  const importProgress = useCallback((rawJson: string): ImportProgressResult => {
    const result = importProgressJson(rawJson);
    if (result.ok) {
      setProgress(result.data);
    }
    return result;
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = clearProgress();
    setProgress(fresh);
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      toggleSectionCompleted,
      markLabCompleted,
      toggleBookmarkedQuestion,
      recordExamAttempt,
      removeMissedQuestion,
      recordSubnetResult,
      setFlashcardConfidence,
      exportProgress,
      importProgress,
      resetProgress,
    }),
    [
      progress,
      toggleSectionCompleted,
      markLabCompleted,
      toggleBookmarkedQuestion,
      recordExamAttempt,
      removeMissedQuestion,
      recordSubnetResult,
      setFlashcardConfidence,
      exportProgress,
      importProgress,
      resetProgress,
    ],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
