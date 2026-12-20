import { beforeEach, describe, expect, it } from 'vitest';
import type { ExamAttemptSummary, UserProgress } from '../types';
import {
  PROGRESS_SCHEMA_VERSION,
  PROGRESS_STORAGE_KEY,
  clearProgress,
  createDefaultProgress,
  exportProgressJson,
  importProgressJson,
  loadProgress,
  saveProgress,
} from './storage';

function makeSampleAttempt(): ExamAttemptSummary {
  return {
    id: 'attempt-001',
    completedAt: '2026-12-20T12:00:00.000Z',
    mode: 'exam',
    totalQuestions: 10,
    correctCount: 8,
    scaledScore: 860,
    passed: true,
    durationSec: 620,
    domainBreakdown: {
      1: { correct: 2, total: 2 },
      2: { correct: 2, total: 2 },
      3: { correct: 2, total: 3 },
      4: { correct: 1, total: 1 },
      5: { correct: 1, total: 1 },
      6: { correct: 0, total: 1 },
    },
    missedQuestionIds: ['D3-004', 'D6-002'],
  };
}

describe('storage utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns default progress when localStorage is empty', () => {
    const progress = loadProgress();
    expect(progress.version).toBe(PROGRESS_SCHEMA_VERSION);
    expect(progress.completedSections).toEqual([]);
    expect(progress.completedLabs).toEqual([]);
    expect(progress.examHistory).toEqual([]);
    expect(progress.subnetStats).toEqual({
      attempted: 0,
      correct: 0,
      bestStreak: 0,
      currentStreak: 0,
    });
  });

  it('saves and loads a populated UserProgress round-trip', () => {
    const populated: UserProgress = {
      ...createDefaultProgress('2026-12-20'),
      completedSections: ['d1-s1', 'd2-s1'],
      completedLabs: ['lab-01'],
      bookmarkedQuestions: ['D1-001'],
      missedQuestionIds: ['D3-004'],
      examHistory: [makeSampleAttempt()],
      subnetStats: {
        attempted: 12,
        correct: 10,
        bestStreak: 6,
        currentStreak: 3,
      },
      flashcardStates: {
        'fc-001': {
          confidence: 'mastered',
          reviewCount: 4,
          lastReviewedAt: '2026-12-20T10:00:00.000Z',
        },
      },
      studyStreakDays: 5,
    };

    expect(saveProgress(populated)).toBe(true);
    expect(loadProgress()).toEqual(populated);
  });

  it('falls back safely to default progress when stored JSON is corrupted', () => {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, '{not-valid-json');
    const loaded = loadProgress();
    expect(loaded.version).toBe(PROGRESS_SCHEMA_VERSION);
    expect(loaded.completedSections).toEqual([]);
  });

  it('exports and imports valid JSON backups cleanly', () => {
    const original: UserProgress = {
      ...createDefaultProgress('2026-12-20'),
      completedSections: ['d3-s2'],
      completedLabs: ['lab-02'],
      studyStreakDays: 3,
    };

    const raw = exportProgressJson(original);
    clearProgress();

    const result = importProgressJson(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toEqual(original);
    }
    expect(loadProgress()).toEqual(original);
  });

  it('rejects malformed JSON and invalid schemas without crashing', () => {
    const malformed = importProgressJson('{{{bad');
    expect(malformed.ok).toBe(false);

    const wrongVersion = importProgressJson(
      JSON.stringify({ ...createDefaultProgress(), version: 999 }),
    );
    expect(wrongVersion.ok).toBe(false);

    const invalidSubnetStats = importProgressJson(
      JSON.stringify({
        ...createDefaultProgress(),
        subnetStats: {
          attempted: 2,
          correct: 5,
          bestStreak: 1,
          currentStreak: 1,
        },
      }),
    );
    expect(invalidSubnetStats.ok).toBe(false);

    const invalidFlashcard = importProgressJson(
      JSON.stringify({
        ...createDefaultProgress(),
        flashcardStates: {
          'fc-1': {
            confidence: 'unknown-level',
            reviewCount: 1,
            lastReviewedAt: '2026-12-20T00:00:00.000Z',
          },
        },
      }),
    );
    expect(invalidFlashcard.ok).toBe(false);
  });
});
