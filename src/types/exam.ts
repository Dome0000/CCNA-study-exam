import type { DomainId } from './curriculum';

/**
 * Supported CCNA 200-301 mock exam question formats.
 */
export type QuestionType = 'single' | 'multiple' | 'drag-drop' | 'simlet';

/**
 * Relative difficulty level for filtering and adaptive readiness analysis.
 */
export type DifficultyLevel = 'foundation' | 'exam-ready' | 'hard';

/**
 * Left-to-right matching pair for drag-and-drop questions.
 */
export interface DragDropPair {
  left: string;
  right: string;
}

/**
 * Simulated Cisco IOS CLI output exhibit attached to simlet or exhibit questions.
 */
export interface CliExhibit {
  deviceName: string;
  command: string;
  output: string;
}

/**
 * Authentic bilingual CCNA 200-301 v1.1 practice / mock exam question.
 */
export interface ExamQuestion {
  /** Stable identifier (e.g., `D1-001` .. `D6-010`). */
  id: string;
  domainId: DomainId;
  topicTag: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  questionEn: string;
  questionTh: string;
  cliExhibit?: CliExhibit;
  options?: string[];
  correctIndices?: number[];
  selectCount?: number;
  dragDropPairs?: DragDropPair[];
  /** Detailed Thai explanation covering why the correct choice(s) are right AND why each distractor is wrong. */
  explanationTh: string;
  /** Concise English technical rationale. */
  explanationEn: string;
  /** Practical exam trap or memory trick in Thai. */
  examTipTh: string;
}

/**
 * Mock exam delivery mode (`exam`: real timed simulation, `tutor`: immediate bilingual feedback).
 */
export type MockExamMode = 'exam' | 'tutor';

/**
 * User-selected configuration when launching a mock exam session.
 */
export interface MockExamConfig {
  mode: MockExamMode;
  questionCount: number;
  durationMinutes: number;
  domainFilter: DomainId[] | 'all';
  strictNoBacktrack: boolean;
  shuffleQuestions: boolean;
}

/**
 * Recorded answer and timing telemetry for a single answered exam question.
 */
export interface ExamAnswerRecord {
  questionId: string;
  selectedIndices?: number[];
  dragDropMapping?: Record<string, string>;
  isCorrect: boolean;
  timeSpentSec: number;
}

/**
 * Completed mock exam attempt persisted to user progress history.
 */
export interface ExamAttemptSummary {
  id: string;
  completedAt: string;
  mode: MockExamMode;
  totalQuestions: number;
  correctCount: number;
  scaledScore: number;
  passed: boolean;
  durationSec: number;
  domainBreakdown: Record<DomainId, { correct: number; total: number }>;
  missedQuestionIds: string[];
}
