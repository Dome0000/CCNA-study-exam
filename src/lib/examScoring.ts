import type {
  DomainId,
  DomainSlug,
  ExamAnswerRecord,
  ExamAttemptSummary,
  ExamQuestion,
  LabScenario,
  MockExamConfig,
  MockExamMode,
  StudyDomain,
  UserProgress,
} from '../types';
import { ALL_DOMAIN_IDS, CCNA_DOMAIN_META } from './domains';

export const PASSING_SCALED_SCORE = 825;
export const MIN_SCALED_SCORE = 300;
export const MAX_SCALED_SCORE = 1000;

export const DOMAIN_WEIGHT_MAP: Record<DomainId, number> = {
  1: 20,
  2: 20,
  3: 25,
  4: 10,
  5: 15,
  6: 10,
};

export interface DomainMasterySummary {
  domainId: DomainId;
  slug: DomainSlug;
  titleEn: string;
  titleTh: string;
  weightPercent: number;
  sectionsCompleted: number;
  sectionsTotal: number;
  labsCompleted: number;
  labsTotal: number;
  examAccuracyPercent: number | null;
  masteryPercent: number;
}

export interface ReadinessScoreInput {
  progress: UserProgress;
  domains: readonly StudyDomain[];
  labs: readonly LabScenario[];
}

export interface ReadinessSummary {
  overallReadinessPercent: number;
  studyPercent: number;
  labPercent: number;
  subnetAccuracyPercent: number;
  recentExamPercent: number;
  latestScaledScore: number | null;
  domainMastery: DomainMasterySummary[];
  recommendedDomain: DomainMasterySummary;
}

function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

/**
 * Allocates integer target quotas across domains proportionally to their CCNA weights
 * using the largest-remainder (Hamilton) method so the sum equals `totalCount`.
 */
function allocateDomainQuotas(
  domainIds: readonly DomainId[],
  totalCount: number,
): Record<DomainId, number> {
  const quotas: Record<DomainId, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
  };

  if (domainIds.length === 0 || totalCount <= 0) {
    return quotas;
  }

  const totalWeight = domainIds.reduce(
    (sum, domainId) => sum + DOMAIN_WEIGHT_MAP[domainId],
    0,
  );

  if (totalWeight <= 0) {
    return quotas;
  }

  const remainders: Array<{ domainId: DomainId; remainder: number; weight: number }> = [];
  let assigned = 0;

  for (const domainId of domainIds) {
    const exact = (totalCount * DOMAIN_WEIGHT_MAP[domainId]) / totalWeight;
    const base = Math.floor(exact);
    quotas[domainId] = base;
    assigned += base;
    remainders.push({
      domainId,
      remainder: exact - base,
      weight: DOMAIN_WEIGHT_MAP[domainId],
    });
  }

  let leftover = totalCount - assigned;
  remainders.sort((a, b) => {
    if (b.remainder !== a.remainder) {
      return b.remainder - a.remainder;
    }
    if (b.weight !== a.weight) {
      return b.weight - a.weight;
    }
    return a.domainId - b.domainId;
  });

  let idx = 0;
  while (leftover > 0 && remainders.length > 0) {
    const target = remainders[idx % remainders.length];
    quotas[target.domainId] += 1;
    leftover -= 1;
    idx += 1;
  }

  return quotas;
}

/**
 * Samples exam questions according to CCNA 200-301 v1.1 domain weights (20/20/25/10/15/10)
 * when `domainFilter === 'all'`, or filters to selected domains. Gracefully handles pools
 * smaller than the requested count without duplicating questions.
 */
export function sampleExamQuestions(
  allQuestions: readonly ExamQuestion[],
  config: MockExamConfig,
  rng: () => number = Math.random,
): ExamQuestion[] {
  if (allQuestions.length === 0 || config.questionCount <= 0) {
    return [];
  }

  const { domainFilter } = config;
  const activeDomains: DomainId[] =
    domainFilter === 'all'
      ? [...ALL_DOMAIN_IDS]
      : ALL_DOMAIN_IDS.filter((id) => domainFilter.includes(id));

  if (activeDomains.length === 0) {
    return [];
  }

  const poolsByDomain: Record<DomainId, ExamQuestion[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };

  for (const question of allQuestions) {
    if (activeDomains.includes(question.domainId)) {
      poolsByDomain[question.domainId].push(question);
    }
  }

  for (const domainId of activeDomains) {
    if (config.shuffleQuestions) {
      poolsByDomain[domainId] = shuffleArray(poolsByDomain[domainId], rng);
    }
  }

  const totalAvailable = activeDomains.reduce(
    (sum, domainId) => sum + poolsByDomain[domainId].length,
    0,
  );

  if (totalAvailable === 0) {
    return [];
  }

  const targetTotal = Math.min(config.questionCount, totalAvailable);
  const quotas = allocateDomainQuotas(activeDomains, targetTotal);

  const selected: ExamQuestion[] = [];
  const leftoversByDomain: Record<DomainId, ExamQuestion[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
  };

  for (const domainId of activeDomains) {
    const pool = poolsByDomain[domainId];
    const take = Math.min(quotas[domainId], pool.length);
    selected.push(...pool.slice(0, take));
    leftoversByDomain[domainId] = pool.slice(take);
  }

  // Redistribute any deficit when one or more domains had fewer questions than their quota.
  let remainingNeeded = targetTotal - selected.length;
  if (remainingNeeded > 0) {
    const orderedDomains = [...activeDomains].sort(
      (a, b) => DOMAIN_WEIGHT_MAP[b] - DOMAIN_WEIGHT_MAP[a] || a - b,
    );
    let progressed = true;
    while (remainingNeeded > 0 && progressed) {
      progressed = false;
      for (const domainId of orderedDomains) {
        if (remainingNeeded <= 0) {
          break;
        }
        const nextQuestion = leftoversByDomain[domainId].shift();
        if (nextQuestion) {
          selected.push(nextQuestion);
          remainingNeeded -= 1;
          progressed = true;
        }
      }
    }
  }

  return config.shuffleQuestions ? shuffleArray(selected, rng) : selected;
}

/**
 * Evaluates a user's answer for single-choice, multi-choice, simlet, and drag-and-drop questions.
 */
export function evaluateQuestionAnswer(
  question: ExamQuestion,
  selectedIndices?: readonly number[],
  dragDropMapping?: Readonly<Record<string, string>>,
): boolean {
  if (question.type === 'drag-drop') {
    const pairs = question.dragDropPairs;
    if (!pairs || pairs.length === 0 || !dragDropMapping) {
      return false;
    }
    return pairs.every(
      (pair) =>
        Object.prototype.hasOwnProperty.call(dragDropMapping, pair.left) &&
        dragDropMapping[pair.left] === pair.right,
    );
  }

  const expected = question.correctIndices;
  if (!expected || expected.length === 0 || !selectedIndices || selectedIndices.length === 0) {
    return false;
  }

  const expectedSet = new Set(expected);
  const selectedSet = new Set(selectedIndices);

  if (selectedSet.size !== expectedSet.size) {
    return false;
  }

  for (const index of expectedSet) {
    if (!selectedSet.has(index)) {
      return false;
    }
  }

  return true;
}

/**
 * Computes Cisco-style 300–1000 scaled score (pass threshold >= 825, equivalent to 75% accuracy).
 */
export function calculateScaledScore(
  correctCount: number,
  totalQuestions: number,
): number {
  if (totalQuestions <= 0) {
    return MIN_SCALED_SCORE;
  }
  const clampedCorrect = Math.min(Math.max(correctCount, 0), totalQuestions);
  const ratio = clampedCorrect / totalQuestions;
  return Math.round(
    MIN_SCALED_SCORE + ratio * (MAX_SCALED_SCORE - MIN_SCALED_SCORE),
  );
}

/**
 * Builds a persisted `ExamAttemptSummary` across all 6 CCNA domains from an answered exam session.
 */
export function buildExamAttemptSummary(
  questions: readonly ExamQuestion[],
  answers: Readonly<Record<string, ExamAnswerRecord>>,
  mode: MockExamMode,
  durationSec: number,
): ExamAttemptSummary {
  const domainBreakdown: Record<DomainId, { correct: number; total: number }> = {
    1: { correct: 0, total: 0 },
    2: { correct: 0, total: 0 },
    3: { correct: 0, total: 0 },
    4: { correct: 0, total: 0 },
    5: { correct: 0, total: 0 },
    6: { correct: 0, total: 0 },
  };

  let correctCount = 0;
  const missedQuestionIds: string[] = [];

  for (const question of questions) {
    domainBreakdown[question.domainId].total += 1;
    const answerRecord = answers[question.id];
    const isCorrect = answerRecord
      ? evaluateQuestionAnswer(
          question,
          answerRecord.selectedIndices,
          answerRecord.dragDropMapping,
        )
      : false;

    if (isCorrect) {
      correctCount += 1;
      domainBreakdown[question.domainId].correct += 1;
    } else {
      missedQuestionIds.push(question.id);
    }
  }

  const totalQuestions = questions.length;
  const scaledScore = calculateScaledScore(correctCount, totalQuestions);
  const passed = totalQuestions > 0 && scaledScore >= PASSING_SCALED_SCORE;

  return {
    id: `exam-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    completedAt: new Date().toISOString(),
    mode,
    totalQuestions,
    correctCount,
    scaledScore,
    passed,
    durationSec: Math.max(0, Math.round(durationSec)),
    domainBreakdown,
    missedQuestionIds,
  };
}

/**
 * Combines study completion, CLI lab completion, subnetting accuracy, and recent mock exam
 * scores into an overall 0–100% readiness indicator, per-domain mastery, and weakest domain focus.
 */
export function calculateReadinessScore({
  progress,
  domains,
  labs,
}: ReadinessScoreInput): ReadinessSummary {
  const completedSectionsSet = new Set(progress.completedSections);
  const completedLabsSet = new Set(progress.completedLabs);

  const totalSections = domains.reduce((sum, d) => sum + d.sections.length, 0);
  const completedSectionsCount = domains.reduce(
    (sum, d) =>
      sum + d.sections.filter((sec) => completedSectionsSet.has(sec.id)).length,
    0,
  );
  const studyPercent =
    totalSections > 0
      ? Math.round((completedSectionsCount / totalSections) * 100)
      : 0;

  const totalLabs = labs.length;
  const completedLabsCount = labs.filter((lab) =>
    completedLabsSet.has(lab.id),
  ).length;
  const labPercent =
    totalLabs > 0 ? Math.round((completedLabsCount / totalLabs) * 100) : 0;

  const subnetAccuracyPercent =
    progress.subnetStats.attempted > 0
      ? Math.round(
          (progress.subnetStats.correct / progress.subnetStats.attempted) * 100,
        )
      : 0;

  const recentExams = progress.examHistory.slice(0, 3);
  const latestScaledScore = recentExams[0]?.scaledScore ?? null;
  const recentExamPercent =
    recentExams.length > 0
      ? Math.round(
          recentExams.reduce((sum, attempt) => {
            const normalized =
              ((attempt.scaledScore - MIN_SCALED_SCORE) /
                (MAX_SCALED_SCORE - MIN_SCALED_SCORE)) *
              100;
            return sum + Math.min(Math.max(normalized, 0), 100);
          }, 0) / recentExams.length,
        )
      : 0;

  const overallReadinessPercent = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        studyPercent * 0.3 +
          labPercent * 0.25 +
          subnetAccuracyPercent * 0.15 +
          recentExamPercent * 0.3,
      ),
    ),
  );

  // Per-domain mastery breakdown across all 6 CCNA domains
  const domainMap = new Map<DomainId, StudyDomain>();
  for (const domain of domains) {
    domainMap.set(domain.id, domain);
  }

  const recentExamWindow = progress.examHistory.slice(0, 5);

  const domainMastery: DomainMasterySummary[] = CCNA_DOMAIN_META.map((meta) => {
    const domain = domainMap.get(meta.id);
    const sections = domain?.sections ?? [];
    const sectionsTotal = sections.length;
    const sectionsCompleted = sections.filter((s) =>
      completedSectionsSet.has(s.id),
    ).length;

    const domainLabs = labs.filter((lab) => lab.domainId === meta.id);
    const labsTotal = domainLabs.length;
    const labsCompleted = domainLabs.filter((lab) =>
      completedLabsSet.has(lab.id),
    ).length;

    let examCorrect = 0;
    let examTotal = 0;
    for (const attempt of recentExamWindow) {
      const entry = attempt.domainBreakdown[meta.id];
      if (entry) {
        examCorrect += entry.correct;
        examTotal += entry.total;
      }
    }
    const examAccuracyPercent =
      examTotal > 0 ? Math.round((examCorrect / examTotal) * 100) : null;

    const sectionPct =
      sectionsTotal > 0 ? (sectionsCompleted / sectionsTotal) * 100 : 0;
    const labPct = labsTotal > 0 ? (labsCompleted / labsTotal) * 100 : 0;

    let masteryRaw = 0;
    if (labsTotal > 0) {
      masteryRaw =
        sectionPct * 0.35 +
        labPct * 0.25 +
        (examAccuracyPercent ?? 0) * 0.4;
    } else {
      masteryRaw = sectionPct * 0.55 + (examAccuracyPercent ?? 0) * 0.45;
    }

    return {
      domainId: meta.id,
      slug: meta.slug,
      titleEn: meta.titleEn,
      titleTh: meta.titleTh,
      weightPercent: meta.weightPercent,
      sectionsCompleted,
      sectionsTotal,
      labsCompleted,
      labsTotal,
      examAccuracyPercent,
      masteryPercent: Math.min(100, Math.max(0, Math.round(masteryRaw))),
    };
  });

  // Recommend the weakest domain; break ties by highest official exam weight.
  const recommendedDomain = [...domainMastery].sort((a, b) => {
    if (a.masteryPercent !== b.masteryPercent) {
      return a.masteryPercent - b.masteryPercent;
    }
    if (b.weightPercent !== a.weightPercent) {
      return b.weightPercent - a.weightPercent;
    }
    return a.domainId - b.domainId;
  })[0];

  return {
    overallReadinessPercent,
    studyPercent,
    labPercent,
    subnetAccuracyPercent,
    recentExamPercent,
    latestScaledScore,
    domainMastery,
    recommendedDomain,
  };
}
