import { describe, expect, it } from 'vitest';
import type {
  DomainId,
  ExamAnswerRecord,
  ExamQuestion,
  LabScenario,
  MockExamConfig,
  StudyDomain,
  UserProgress,
} from '../types';
import { CCNA_DOMAIN_META } from './domains';
import {
  PASSING_SCALED_SCORE,
  buildExamAttemptSummary,
  calculateReadinessScore,
  calculateScaledScore,
  evaluateQuestionAnswer,
  sampleExamQuestions,
} from './examScoring';
import { createDefaultProgress } from './storage';

function makeQuestion(
  id: string,
  domainId: DomainId,
  overrides: Partial<ExamQuestion> = {},
): ExamQuestion {
  return {
    id,
    domainId,
    topicTag: 'General',
    type: 'single',
    difficulty: 'exam-ready',
    questionEn: `Sample question ${id}`,
    questionTh: `คำถามตัวอย่าง ${id}`,
    options: ['Option A', 'Option B', 'Option C', 'Option D'],
    correctIndices: [1],
    explanationTh: 'อธิบายเฉลยภาษาไทย',
    explanationEn: 'English rationale',
    examTipTh: 'เคล็ดลับการสอบ',
    ...overrides,
  };
}

function createFullPool(countPerDomain: number): ExamQuestion[] {
  const pool: ExamQuestion[] = [];
  const domains: DomainId[] = [1, 2, 3, 4, 5, 6];
  for (const domainId of domains) {
    for (let i = 1; i <= countPerDomain; i += 1) {
      pool.push(makeQuestion(`D${domainId}-${String(i).padStart(3, '0')}`, domainId));
    }
  }
  return pool;
}

describe('examScoring', () => {
  describe('sampleExamQuestions', () => {
    it('respects exact CCNA 200-301 v1.1 blueprint weights (20/20/25/10/15/10) for 100 questions', () => {
      const pool = createFullPool(30);
      const config: MockExamConfig = {
        mode: 'exam',
        questionCount: 100,
        durationMinutes: 120,
        domainFilter: 'all',
        strictNoBacktrack: true,
        shuffleQuestions: false,
      };

      const sampled = sampleExamQuestions(pool, config);
      expect(sampled).toHaveLength(100);

      const counts: Record<DomainId, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
      for (const q of sampled) {
        counts[q.domainId] += 1;
      }

      expect(counts).toEqual({
        1: 20,
        2: 20,
        3: 25,
        4: 10,
        5: 15,
        6: 10,
      });

      // Ensure no duplicate IDs
      expect(new Set(sampled.map((q) => q.id)).size).toBe(100);
    });

    it('allocates proportional counts cleanly for 25-question sprint', () => {
      const pool = createFullPool(20);
      const config: MockExamConfig = {
        mode: 'exam',
        questionCount: 25,
        durationMinutes: 30,
        domainFilter: 'all',
        strictNoBacktrack: false,
        shuffleQuestions: true,
      };

      const sampled = sampleExamQuestions(pool, config, () => 0.42);
      expect(sampled).toHaveLength(25);

      const counts: Record<DomainId, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
      for (const q of sampled) {
        counts[q.domainId] += 1;
      }

      // 20%=5, 20%=5, 25%=6.25, 10%=2.5, 15%=3.75, 10%=2.5 -> Hamilton gives D1=5, D2=5, D3=6, D4=3, D5=4, D6=2 (or D6=3/D4=2)
      expect(counts[1]).toBe(5);
      expect(counts[2]).toBe(5);
      expect(counts[3]).toBe(6);
      expect(counts[5]).toBe(4);
      expect(counts[4] + counts[6]).toBe(5);
    });

    it('filters strictly to selected domains when domainFilter is an array', () => {
      const pool = createFullPool(15);
      const config: MockExamConfig = {
        mode: 'tutor',
        questionCount: 20,
        durationMinutes: 30,
        domainFilter: [2, 3],
        strictNoBacktrack: false,
        shuffleQuestions: false,
      };

      const sampled = sampleExamQuestions(pool, config);
      expect(sampled).toHaveLength(20);
      expect(sampled.every((q) => q.domainId === 2 || q.domainId === 3)).toBe(true);
    });

    it('gracefully handles pools smaller than requested count and redistributes shortfalls', () => {
      const smallPool: ExamQuestion[] = [
        makeQuestion('D1-1', 1),
        makeQuestion('D1-2', 1),
        makeQuestion('D3-1', 3),
        makeQuestion('D3-2', 3),
        makeQuestion('D3-3', 3),
        makeQuestion('D3-4', 3),
        makeQuestion('D3-5', 3),
      ];
      const config: MockExamConfig = {
        mode: 'exam',
        questionCount: 10,
        durationMinutes: 15,
        domainFilter: 'all',
        strictNoBacktrack: false,
        shuffleQuestions: false,
      };

      const sampled = sampleExamQuestions(smallPool, config);
      expect(sampled).toHaveLength(7);
      expect(new Set(sampled.map((q) => q.id)).size).toBe(7);
    });

    it('returns empty array for empty pools or zero questionCount', () => {
      const config: MockExamConfig = {
        mode: 'exam',
        questionCount: 0,
        durationMinutes: 30,
        domainFilter: 'all',
        strictNoBacktrack: false,
        shuffleQuestions: false,
      };
      expect(sampleExamQuestions(createFullPool(5), config)).toEqual([]);
      expect(
        sampleExamQuestions([], { ...config, questionCount: 10 }),
      ).toEqual([]);
    });
  });

  describe('evaluateQuestionAnswer', () => {
    it('evaluates single-choice and simlet questions', () => {
      const single = makeQuestion('Q1', 1, { type: 'single', correctIndices: [2] });
      expect(evaluateQuestionAnswer(single, [2])).toBe(true);
      expect(evaluateQuestionAnswer(single, [1])).toBe(false);
      expect(evaluateQuestionAnswer(single, [2, 3])).toBe(false);
      expect(evaluateQuestionAnswer(single, undefined)).toBe(false);

      const simlet = makeQuestion('Q2', 3, { type: 'simlet', correctIndices: [0] });
      expect(evaluateQuestionAnswer(simlet, [0])).toBe(true);
      expect(evaluateQuestionAnswer(simlet, [1])).toBe(false);
    });

    it('evaluates multiple-choice questions with exact set match regardless of order', () => {
      const multi = makeQuestion('Q3', 2, {
        type: 'multiple',
        selectCount: 2,
        correctIndices: [1, 3],
      });
      expect(evaluateQuestionAnswer(multi, [3, 1])).toBe(true);
      expect(evaluateQuestionAnswer(multi, [1, 3])).toBe(true);
      expect(evaluateQuestionAnswer(multi, [1])).toBe(false);
      expect(evaluateQuestionAnswer(multi, [1, 2, 3])).toBe(false);
      expect(evaluateQuestionAnswer(multi, [0, 3])).toBe(false);
    });

    it('evaluates drag-and-drop questions requiring every left->right pair to match', () => {
      const dd = makeQuestion('Q4', 5, {
        type: 'drag-drop',
        options: undefined,
        correctIndices: undefined,
        dragDropPairs: [
          { left: 'SSH', right: 'TCP 22' },
          { left: 'DNS', right: 'UDP/TCP 53' },
          { left: 'SNMP', right: 'UDP 161' },
        ],
      });

      expect(
        evaluateQuestionAnswer(dd, undefined, {
          SSH: 'TCP 22',
          DNS: 'UDP/TCP 53',
          SNMP: 'UDP 161',
        }),
      ).toBe(true);

      expect(
        evaluateQuestionAnswer(dd, undefined, {
          SSH: 'TCP 22',
          DNS: 'UDP 161',
          SNMP: 'UDP/TCP 53',
        }),
      ).toBe(false);

      expect(
        evaluateQuestionAnswer(dd, undefined, {
          SSH: 'TCP 22',
          DNS: 'UDP/TCP 53',
        }),
      ).toBe(false);
    });
  });

  describe('calculateScaledScore', () => {
    it('maps 0% to 300, 75% to 825 (pass threshold), and 100% to 1000', () => {
      expect(calculateScaledScore(0, 100)).toBe(300);
      expect(calculateScaledScore(75, 100)).toBe(PASSING_SCALED_SCORE);
      expect(calculateScaledScore(100, 100)).toBe(1000);
    });

    it('clamps out-of-range inputs and handles 0 total questions', () => {
      expect(calculateScaledScore(0, 0)).toBe(300);
      expect(calculateScaledScore(-5, 20)).toBe(300);
      expect(calculateScaledScore(25, 20)).toBe(1000);
    });
  });

  describe('buildExamAttemptSummary', () => {
    it('computes domain breakdown, missed IDs, scaled score, and pass/fail status', () => {
      const questions: ExamQuestion[] = [
        makeQuestion('D1-001', 1, { correctIndices: [0] }),
        makeQuestion('D2-001', 2, {
          type: 'multiple',
          correctIndices: [0, 2],
        }),
        makeQuestion('D3-001', 3, { correctIndices: [1] }),
        makeQuestion('D4-001', 4, {
          type: 'drag-drop',
          options: undefined,
          correctIndices: undefined,
          dragDropPairs: [{ left: 'NTP', right: 'UDP 123' }],
        }),
      ];

      const answers: Record<string, ExamAnswerRecord> = {
        'D1-001': { questionId: 'D1-001', selectedIndices: [0], isCorrect: true, timeSpentSec: 20 },
        'D2-001': { questionId: 'D2-001', selectedIndices: [2, 0], isCorrect: true, timeSpentSec: 35 },
        'D3-001': { questionId: 'D3-001', selectedIndices: [3], isCorrect: false, timeSpentSec: 15 },
        'D4-001': {
          questionId: 'D4-001',
          dragDropMapping: { NTP: 'UDP 123' },
          isCorrect: true,
          timeSpentSec: 18,
        },
      };

      const summary = buildExamAttemptSummary(questions, answers, 'exam', 88);

      expect(summary.totalQuestions).toBe(4);
      expect(summary.correctCount).toBe(3);
      expect(summary.scaledScore).toBe(825);
      expect(summary.passed).toBe(true);
      expect(summary.durationSec).toBe(88);
      expect(summary.missedQuestionIds).toEqual(['D3-001']);
      expect(summary.domainBreakdown).toEqual({
        1: { correct: 1, total: 1 },
        2: { correct: 1, total: 1 },
        3: { correct: 0, total: 1 },
        4: { correct: 1, total: 1 },
        5: { correct: 0, total: 0 },
        6: { correct: 0, total: 0 },
      });
    });
  });

  describe('calculateReadinessScore', () => {
    const mockDomains: StudyDomain[] = CCNA_DOMAIN_META.map((meta) => ({
      ...meta,
      diagramIds: [...meta.diagramIds],
      sections: [
        {
          id: `d${meta.id}-s1`,
          titleTh: 'Section 1',
          titleEn: 'Section 1',
          summaryTh: 'Summary',
          keyPointsTh: [],
        },
        {
          id: `d${meta.id}-s2`,
          titleTh: 'Section 2',
          titleEn: 'Section 2',
          summaryTh: 'Summary',
          keyPointsTh: [],
        },
      ],
      cheatSheet: [],
      miniQuiz: [],
    }));

    const mockLabs: LabScenario[] = [
      {
        id: 'lab-1',
        number: 1,
        domainId: 2,
        titleEn: 'VLAN Lab',
        titleTh: 'แล็บ VLAN',
        difficulty: 'foundation',
        estimatedMinutes: 15,
        scenarioTh: 'Scenario',
        devices: [],
        links: [],
        tasks: [],
        referenceSolution: {},
      },
      {
        id: 'lab-2',
        number: 2,
        domainId: 3,
        titleEn: 'OSPF Lab',
        titleTh: 'แล็บ OSPF',
        difficulty: 'exam-ready',
        estimatedMinutes: 20,
        scenarioTh: 'Scenario',
        devices: [],
        links: [],
        tasks: [],
        referenceSolution: {},
      },
    ];

    it('returns 0% readiness and recommends highest-weight domain (Domain 3) for fresh user', () => {
      const fresh = createDefaultProgress('2026-01-01');
      const result = calculateReadinessScore({
        progress: fresh,
        domains: mockDomains,
        labs: mockLabs,
      });

      expect(result.overallReadinessPercent).toBe(0);
      expect(result.latestScaledScore).toBeNull();
      expect(result.domainMastery).toHaveLength(6);
      expect(result.recommendedDomain.domainId).toBe(3); // 25% weight tie-breaker
    });

    it('calculates combined readiness and identifies weakest domain accurately', () => {
      const progress: UserProgress = {
        ...createDefaultProgress('2026-01-05'),
        completedSections: ['d1-s1', 'd1-s2', 'd2-s1', 'd2-s2', 'd3-s1', 'd3-s2'],
        completedLabs: ['lab-1'],
        subnetStats: {
          attempted: 10,
          correct: 8,
          bestStreak: 5,
          currentStreak: 2,
        },
        examHistory: [
          {
            id: 'exam-1',
            completedAt: '2026-01-05T10:00:00Z',
            mode: 'exam',
            totalQuestions: 20,
            correctCount: 16,
            scaledScore: 860,
            passed: true,
            durationSec: 900,
            domainBreakdown: {
              1: { correct: 4, total: 4 },
              2: { correct: 4, total: 4 },
              3: { correct: 4, total: 4 },
              4: { correct: 2, total: 2 },
              5: { correct: 1, total: 4 },
              6: { correct: 1, total: 2 },
            },
            missedQuestionIds: ['D5-001', 'D5-002', 'D5-003', 'D6-001'],
          },
        ],
      };

      const result = calculateReadinessScore({
        progress,
        domains: mockDomains,
        labs: mockLabs,
      });

      // Study: 6/12 = 50% (*0.30 = 15)
      // Labs: 1/2 = 50% (*0.25 = 12.5)
      // Subnet: 8/10 = 80% (*0.15 = 12)
      // Exam: (860-300)/700 = 80% (*0.30 = 24)
      // Total = 63.5 -> 64%
      expect(result.studyPercent).toBe(50);
      expect(result.labPercent).toBe(50);
      expect(result.subnetAccuracyPercent).toBe(80);
      expect(result.recentExamPercent).toBe(80);
      expect(result.overallReadinessPercent).toBe(64);
      expect(result.latestScaledScore).toBe(860);
      // Domain 5 has 0% study and 25% exam -> lowest mastery (11%)
      expect(result.recommendedDomain.domainId).toBe(5);
    });
  });
});
