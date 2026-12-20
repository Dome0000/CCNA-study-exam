import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  Flag,
  Languages,
  Lightbulb,
  Lock,
  Play,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { DragDropQuestion } from '../components/features/DragDropQuestion';
import { ExamReportView } from '../components/features/ExamReportView';
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  Modal,
  ProgressBar,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { EXAM_QUESTIONS } from '../data/exams';
import { ALL_DOMAIN_IDS, CCNA_DOMAIN_META } from '../lib/domains';
import {
  buildExamAttemptSummary,
  evaluateQuestionAnswer,
  PASSING_SCALED_SCORE,
  sampleExamQuestions,
} from '../lib/examScoring';
import type {
  DomainId,
  ExamAnswerRecord,
  ExamAttemptSummary,
  ExamQuestion,
  MockExamConfig,
  MockExamMode,
} from '../types';

type ExamPhase = 'setup' | 'active' | 'report';

const DEFAULT_CONFIG: MockExamConfig = {
  mode: 'exam',
  questionCount: 25,
  durationMinutes: 30,
  domainFilter: 'all',
  strictNoBacktrack: false,
  shuffleQuestions: true,
};

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function isQuestionAnswered(
  question: ExamQuestion,
  record?: ExamAnswerRecord,
): boolean {
  if (!record) {
    return false;
  }
  if (question.type === 'drag-drop') {
    const pairCount = question.dragDropPairs?.length ?? 0;
    return (
      pairCount > 0 &&
      Object.keys(record.dragDropMapping ?? {}).length === pairCount
    );
  }
  return (record.selectedIndices?.length ?? 0) > 0;
}

export function MockExamPage() {
  const { progress, toggleBookmarkedQuestion, recordExamAttempt } =
    useProgress();

  const [phase, setPhase] = useState<ExamPhase>('setup');
  const [config, setConfig] = useState<MockExamConfig>(DEFAULT_CONFIG);

  const [sessionQuestions, setSessionQuestions] = useState<ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, ExamAnswerRecord>>({});
  const [remainingSec, setRemainingSec] = useState(0);
  const [showThaiHelper, setShowThaiHelper] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [attemptSummary, setAttemptSummary] =
    useState<ExamAttemptSummary | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const questionOpenedAtRef = useRef<number>(Date.now());
  const submittedRef = useRef<boolean>(false);

  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedQuestions),
    [progress.bookmarkedQuestions],
  );

  const poolCountForConfig = useMemo(() => {
    if (config.domainFilter === 'all') {
      return EXAM_QUESTIONS.length;
    }
    const allowed = new Set(config.domainFilter);
    return EXAM_QUESTIONS.filter((q) => allowed.has(q.domainId)).length;
  }, [config.domainFilter]);

  const finishExam = useCallback(
    (
      finalQuestions: readonly ExamQuestion[],
      finalAnswers: Readonly<Record<string, ExamAnswerRecord>>,
      mode: MockExamMode,
    ) => {
      if (submittedRef.current) {
        return;
      }
      submittedRef.current = true;
      const elapsedSec = Math.max(
        1,
        Math.round((Date.now() - startedAtRef.current) / 1000),
      );
      const summary = buildExamAttemptSummary(
        finalQuestions,
        finalAnswers,
        mode,
        elapsedSec,
      );
      setAttemptSummary(summary);
      recordExamAttempt(summary);
      setConfirmSubmitOpen(false);
      setPhase('report');
    },
    [recordExamAttempt],
  );

  // Live countdown timer during active exam
  useEffect(() => {
    if (phase !== 'active') {
      return;
    }
    const interval = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  // Auto-submit when countdown hits 0
  useEffect(() => {
    if (phase === 'active' && remainingSec === 0 && sessionQuestions.length > 0) {
      finishExam(sessionQuestions, answers, config.mode);
    }
  }, [phase, remainingSec, sessionQuestions, answers, config.mode, finishExam]);

  const startExamWithQuestions = (
    questionsToRun: ExamQuestion[],
    runConfig: MockExamConfig,
  ) => {
    if (questionsToRun.length === 0) {
      return;
    }
    submittedRef.current = false;
    startedAtRef.current = Date.now();
    questionOpenedAtRef.current = Date.now();
    setConfig(runConfig);
    setSessionQuestions(questionsToRun);
    setCurrentIndex(0);
    setAnswers({});
    setRemainingSec(runConfig.durationMinutes * 60);
    setShowThaiHelper(runConfig.mode === 'tutor');
    setAttemptSummary(null);
    setPhase('active');
  };

  const launchFromConfig = (runConfig: MockExamConfig) => {
    const sampled = sampleExamQuestions(EXAM_QUESTIONS, runConfig);
    startExamWithQuestions(sampled, runConfig);
  };

  const applyPreset = (
    preset: 'full' | 'sprint' | 'tutor',
    autoLaunch = false,
  ) => {
    let nextConfig: MockExamConfig;
    if (preset === 'full') {
      nextConfig = {
        mode: 'exam',
        questionCount: 100,
        durationMinutes: 120,
        domainFilter: 'all',
        strictNoBacktrack: true,
        shuffleQuestions: true,
      };
    } else if (preset === 'sprint') {
      nextConfig = {
        mode: 'exam',
        questionCount: 25,
        durationMinutes: 30,
        domainFilter: 'all',
        strictNoBacktrack: false,
        shuffleQuestions: true,
      };
    } else {
      nextConfig = {
        mode: 'tutor',
        questionCount: 15,
        durationMinutes: 25,
        domainFilter: 'all',
        strictNoBacktrack: false,
        shuffleQuestions: true,
      };
    }
    setConfig(nextConfig);
    if (autoLaunch) {
      launchFromConfig(nextConfig);
    }
  };

  const toggleDomainInFilter = (domainId: DomainId) => {
    setConfig((prev) => {
      if (prev.domainFilter === 'all') {
        return { ...prev, domainFilter: [domainId] };
      }
      const exists = prev.domainFilter.includes(domainId);
      const next = exists
        ? prev.domainFilter.filter((id) => id !== domainId)
        : [...prev.domainFilter, domainId];
      if (next.length === 0 || next.length === ALL_DOMAIN_IDS.length) {
        return { ...prev, domainFilter: 'all' };
      }
      return { ...prev, domainFilter: next };
    });
  };

  const recordAnswerUpdate = (
    question: ExamQuestion,
    selectedIndices?: number[],
    dragDropMapping?: Record<string, string>,
  ) => {
    const spentDelta = Math.max(
      1,
      Math.round((Date.now() - questionOpenedAtRef.current) / 1000),
    );
    const isCorrect = evaluateQuestionAnswer(
      question,
      selectedIndices,
      dragDropMapping,
    );

    setAnswers((prev) => ({
      ...prev,
      [question.id]: {
        questionId: question.id,
        selectedIndices,
        dragDropMapping,
        isCorrect,
        timeSpentSec: (prev[question.id]?.timeSpentSec ?? 0) + spentDelta,
      },
    }));
    questionOpenedAtRef.current = Date.now();
  };

  const handleOptionClick = (question: ExamQuestion, optIdx: number) => {
    const existing = answers[question.id]?.selectedIndices ?? [];
    if (question.type === 'multiple') {
      const maxSelect =
        question.selectCount ?? question.correctIndices?.length ?? 2;
      let next: number[];
      if (existing.includes(optIdx)) {
        next = existing.filter((idx) => idx !== optIdx);
      } else if (existing.length < maxSelect) {
        next = [...existing, optIdx];
      } else {
        // Replace oldest selection so learners never get stuck
        next = [...existing.slice(1), optIdx];
      }
      recordAnswerUpdate(question, next, undefined);
    } else {
      recordAnswerUpdate(question, [optIdx], undefined);
    }
  };

  const navigateToIndex = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= sessionQuestions.length) {
      return;
    }
    if (config.strictNoBacktrack && targetIdx < currentIndex) {
      return;
    }
    setCurrentIndex(targetIdx);
    questionOpenedAtRef.current = Date.now();
    if (config.mode === 'exam') {
      setShowThaiHelper(false);
    }
  };

  // RENDER PHASE 3: SCORE REPORT
  if (phase === 'report' && attemptSummary) {
    return (
      <ExamReportView
        summary={attemptSummary}
        questions={sessionQuestions}
        answers={answers}
        bookmarkedIds={progress.bookmarkedQuestions}
        onToggleBookmark={toggleBookmarkedQuestion}
        onStartNewExam={() => setPhase('setup')}
        onRetryMissed={() => {
          const missedSet = new Set(attemptSummary.missedQuestionIds);
          const missedQuestions = sessionQuestions.filter((q) =>
            missedSet.has(q.id),
          );
          if (missedQuestions.length > 0) {
            startExamWithQuestions(missedQuestions, {
              ...config,
              mode: 'tutor',
              strictNoBacktrack: false,
              questionCount: missedQuestions.length,
              durationMinutes: Math.max(10, missedQuestions.length * 2),
            });
          }
        }}
      />
    );
  }

  // RENDER PHASE 2: ACTIVE EXAM RUNNER
  if (phase === 'active' && sessionQuestions.length > 0) {
    const currentQuestion = sessionQuestions[currentIndex];
    const currentRecord = answers[currentQuestion.id];
    const answeredCount = sessionQuestions.filter((q) =>
      isQuestionAnswered(q, answers[q.id]),
    ).length;
    const isBookmarked = bookmarkedSet.has(currentQuestion.id);
    const requiredSelections =
      currentQuestion.selectCount ??
      currentQuestion.correctIndices?.length ??
      1;
    const selectedCount = currentRecord?.selectedIndices?.length ?? 0;
    const isLastQuestion = currentIndex === sessionQuestions.length - 1;
    const isLowTime = remainingSec <= 300;
    const isCriticalTime = remainingSec <= 60;

    return (
      <div className="space-y-5">
        {/* Sticky Telemetry Header */}
        <Card padding="sm" className="sticky top-16 z-20 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={config.mode === 'exam' ? 'cyan' : 'emerald'}>
                {config.mode === 'exam' ? 'Exam Simulation' : 'Tutor Mode'}
              </Badge>
              {config.strictNoBacktrack && (
                <Badge variant="amber">
                  <Lock className="h-3 w-3" />
                  Strict No-Backtrack
                </Badge>
              )}
              <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                ข้อ {currentIndex + 1} / {sessionQuestions.length}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={[
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-sm font-bold',
                  isCriticalTime
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : isLowTime
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-300',
                ].join(' ')}
              >
                <Clock className="h-4 w-4" />
                <span>{formatCountdown(remainingSec)}</span>
              </div>

              <Button
                size="sm"
                variant="danger"
                onClick={() => setConfirmSubmitOpen(true)}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>ส่งข้อสอบ</span>
              </Button>
            </div>
          </div>

          <div className="mt-2.5">
            <ProgressBar
              value={answeredCount}
              max={sessionQuestions.length}
              size="sm"
              tone="cyan"
              label={`ตอบไปแล้ว ${answeredCount} จาก ${sessionQuestions.length} ข้อ`}
              showValue
            />
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Active Question Main Card */}
          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            <Card padding="lg" className="space-y-5">
              {/* Question Metadata Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="cyan" className="font-mono">
                    Domain {currentQuestion.domainId}
                  </Badge>
                  <Badge variant="slate" className="font-mono">
                    {currentQuestion.id}
                  </Badge>
                  <Badge variant="default">{currentQuestion.topicTag}</Badge>
                  {currentQuestion.type === 'multiple' && (
                    <Badge variant="amber" className="font-mono">
                      Choose {requiredSelections} ({selectedCount}/
                      {requiredSelections})
                    </Badge>
                  )}
                  {currentQuestion.type === 'drag-drop' && (
                    <Badge variant="amber">Drag & Drop / Match</Badge>
                  )}
                  {currentQuestion.type === 'simlet' && (
                    <Badge variant="emerald">CLI Simlet</Badge>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={showThaiHelper ? 'primary' : 'outline'}
                    onClick={() => setShowThaiHelper((prev) => !prev)}
                  >
                    <Languages className="h-3.5 w-3.5" />
                    <span>แปลโจทย์ & อธิบายเฉลย (TH)</span>
                  </Button>

                  <button
                    type="button"
                    onClick={() => toggleBookmarkedQuestion(currentQuestion.id)}
                    aria-label="บุ๊กมาร์กข้อสอบ"
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 transition-colors hover:border-amber-500/60 hover:text-amber-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-amber-400"
                  >
                    {isBookmarked ? (
                      <>
                        <BookmarkCheck className="h-4 w-4 text-amber-500" />
                        <span className="hidden sm:inline">บุ๊กมาร์กแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-4 w-4" />
                        <span className="hidden sm:inline">บุ๊กมาร์ก</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Authentic English Stem */}
              <div className="space-y-3">
                <p className="text-base font-semibold leading-relaxed text-slate-900 sm:text-lg dark:text-slate-100">
                  {currentQuestion.questionEn}
                </p>

                {/* On-demand Thai Translation */}
                {showThaiHelper && (
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm leading-relaxed text-slate-800 dark:text-cyan-100">
                    <span className="mr-1.5 font-semibold text-cyan-700 dark:text-cyan-300">
                      [คำแปลโจทย์ภาษาไทย]
                    </span>
                    {currentQuestion.questionTh}
                  </div>
                )}
              </div>

              {/* CLI Exhibit */}
              {currentQuestion.cliExhibit && (
                <CodeBlock
                  title={`${currentQuestion.cliExhibit.deviceName}# ${currentQuestion.cliExhibit.command}`}
                  language="cisco-ios"
                  code={currentQuestion.cliExhibit.output}
                />
              )}

              {/* Answer Input Area */}
              {currentQuestion.type === 'drag-drop' &&
              currentQuestion.dragDropPairs ? (
                <DragDropQuestion
                  questionId={currentQuestion.id}
                  pairs={currentQuestion.dragDropPairs}
                  mapping={currentRecord?.dragDropMapping ?? {}}
                  onChange={(nextMap) =>
                    recordAnswerUpdate(currentQuestion, undefined, nextMap)
                  }
                  showResult={
                    config.mode === 'tutor' &&
                    showThaiHelper &&
                    isQuestionAnswered(currentQuestion, currentRecord)
                  }
                />
              ) : (
                <div className="space-y-2.5">
                  {currentQuestion.type === 'multiple' && (
                    <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                      เลือกคำตอบที่ถูกต้องทั้งหมด {requiredSelections} ข้อ (เลือกแล้ว{' '}
                      {selectedCount}/{requiredSelections})
                    </p>
                  )}

                  {(currentQuestion.options ?? []).map((option, optIdx) => {
                    const isSelected =
                      currentRecord?.selectedIndices?.includes(optIdx) ?? false;
                    const showTutorGrading =
                      config.mode === 'tutor' &&
                      showThaiHelper &&
                      isQuestionAnswered(currentQuestion, currentRecord);
                    const isCorrectOpt =
                      currentQuestion.correctIndices?.includes(optIdx) ?? false;

                    let cardClass =
                      'border-slate-200 bg-white text-slate-800 hover:border-cyan-500/60 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-200';
                    if (showTutorGrading) {
                      if (isCorrectOpt) {
                        cardClass =
                          'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                      } else if (isSelected && !isCorrectOpt) {
                        cardClass =
                          'border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                      }
                    } else if (isSelected) {
                      cardClass =
                        'border-cyan-500 bg-cyan-500/15 text-cyan-900 ring-1 ring-cyan-500/40 dark:border-cyan-400 dark:text-cyan-100';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleOptionClick(currentQuestion, optIdx)}
                        className={[
                          'flex w-full cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all',
                          cardClass,
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border font-mono text-xs font-bold',
                            currentQuestion.type === 'multiple'
                              ? 'rounded-md'
                              : 'rounded-full',
                            isSelected
                              ? 'border-cyan-500 bg-cyan-500 text-slate-950'
                              : 'border-slate-400 text-slate-500 dark:border-slate-600 dark:text-slate-400',
                          ].join(' ')}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="flex-1 leading-relaxed">{option}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Bilingual Explanation Area (Immediate in Tutor Mode, Locked in Exam Mode) */}
              {showThaiHelper && (
                <div>
                  {config.mode === 'tutor' ? (
                    <div className="space-y-2.5 rounded-xl border border-emerald-500/30 bg-slate-50 p-4 dark:bg-slate-900/70">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                          <Eye className="h-3.5 w-3.5" />
                          Tutor Mode — คำอธิบายเฉลยละเอียด
                        </span>
                        {currentRecord && (
                          <Badge
                            variant={
                              currentRecord.isCorrect ? 'emerald' : 'rose'
                            }
                          >
                            {currentRecord.isCorrect ? 'ตอบถูก' : 'ยังไม่ถูก'}
                          </Badge>
                        )}
                      </div>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {currentQuestion.explanationTh}
                      </p>
                      <p className="border-t border-slate-200 pt-2 text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <strong>EN:</strong> {currentQuestion.explanationEn}
                      </p>
                      <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        <span>
                          <strong>Exam Tip:</strong> {currentQuestion.examTipTh}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                      <EyeOff className="h-4 w-4 shrink-0 text-amber-500" />
                      <span>
                        โหมด Exam Simulation จะปลดล็อกเฉลยและคำอธิบายละเอียดหลังส่งข้อสอบ
                        (หากต้องการดูเฉลยทันทีให้เลือกโหมด Tutor Mode)
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Navigation Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <Button
                  variant="outline"
                  disabled={currentIndex === 0 || config.strictNoBacktrack}
                  onClick={() => navigateToIndex(currentIndex - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>ข้อก่อนหน้า</span>
                </Button>

                {isLastQuestion ? (
                  <Button
                    variant="primary"
                    onClick={() => setConfirmSubmitOpen(true)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>ส่งข้อสอบและดูผลคะแนน</span>
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={() => navigateToIndex(currentIndex + 1)}
                  >
                    <span>ข้อถัดไป</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </Card>
          </div>

          {/* Right Question Navigator Grid */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <Card padding="md" className="space-y-3 lg:sticky lg:top-36">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  นำทางข้อสอบ ({answeredCount}/{sessionQuestions.length})
                </h3>
              </div>

              {config.strictNoBacktrack && (
                <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] leading-relaxed text-amber-800 dark:text-amber-300">
                  โหมด Strict No-Backtrack: ไม่สามารถย้อนกลับไปข้อที่ผ่านมาแล้วได้
                </p>
              )}

              <div className="grid max-h-[340px] grid-cols-5 gap-1.5 overflow-y-auto pr-1">
                {sessionQuestions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = isQuestionAnswered(q, answers[q.id]);
                  const isMarked = bookmarkedSet.has(q.id);
                  const lockedBack =
                    config.strictNoBacktrack && idx < currentIndex;

                  let tileClass =
                    'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-500/60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300';
                  if (isCurrent) {
                    tileClass =
                      'border-cyan-500 bg-cyan-500 text-slate-950 font-bold';
                  } else if (isAnswered) {
                    tileClass =
                      'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={lockedBack}
                      onClick={() => navigateToIndex(idx)}
                      className={[
                        'relative flex h-9 cursor-pointer items-center justify-center rounded-lg border font-mono text-xs transition-all disabled:cursor-not-allowed disabled:opacity-40',
                        tileClass,
                      ].join(' ')}
                    >
                      <span>{idx + 1}</span>
                      {isMarked && (
                        <span
                          className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-400"
                          aria-label="Bookmarked"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded bg-cyan-500" /> ปัจจุบัน
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded bg-emerald-500/50" /> ตอบแล้ว
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-400" /> บุ๊กมาร์ก
                </span>
              </div>
            </Card>
          </aside>
        </div>

        {/* Confirm Submit Modal */}
        <Modal
          open={confirmSubmitOpen}
          onClose={() => setConfirmSubmitOpen(false)}
          title="ยืนยันการส่งข้อสอบและคำนวณคะแนน"
          description="ระบบจะคำนวณ Scaled Score (300–1000) และแสดงเฉลยละเอียดสองภาษาพร้อมวิเคราะห์รายหมวด"
          maxWidthClass="max-w-md"
          footer={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmSubmitOpen(false)}
              >
                กลับไปทำต่อ
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  finishExam(sessionQuestions, answers, config.mode)
                }
              >
                ยืนยันส่งข้อสอบ
              </Button>
            </>
          }
        >
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <span className="text-slate-600 dark:text-slate-400">
                ตอบไปแล้ว
              </span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {answeredCount} / {sessionQuestions.length} ข้อ
              </span>
            </div>
            {answeredCount < sessionQuestions.length && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  ยังมีข้อสอบที่ยังไม่ได้ตอบจำนวน{' '}
                  <strong>{sessionQuestions.length - answeredCount}</strong> ข้อ
                  (ข้อที่ไม่ตอบจะถูกนับเป็นผิด)
                </span>
              </div>
            )}
          </div>
        </Modal>
      </div>
    );
  }

  // RENDER PHASE 1: PRE-EXAM SETUP
  return (
    <div className="space-y-6">
      {/* Banner */}
      <Card padding="lg" className="noc-grid-bg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan">CCNA 200-301 v1.1 Mock Exam</Badge>
              <Badge variant="emerald">
                Pass Score: {PASSING_SCALED_SCORE} / 1000
              </Badge>
              <Badge variant="slate" className="font-mono">
                คลังข้อสอบ {EXAM_QUESTIONS.length} ข้อ
              </Badge>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              สนามสอบจำลอง CCNA 200-301 v1.1 (Bilingual Exam Engine)
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              โจทย์และตัวเลือกภาษาอังกฤษตามมาตรฐานข้อสอบจริง รองรับ Single-Choice,
              Multi-Choice, CLI Simlet และ Drag-and-Drop พร้อมคำแปลและคำอธิบายเฉลยภาษาไทยทุกข้อ
            </p>
          </div>
        </div>
      </Card>

      {EXAM_QUESTIONS.length === 0 ? (
        <Card padding="lg" className="text-center">
          <ClipboardCheck className="mx-auto h-10 w-10 text-cyan-500" />
          <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
            คลังข้อสอบกำลังเตรียมพร้อม
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            ยังไม่มีข้อสอบใน{' '}
            <code className="font-mono text-cyan-600 dark:text-cyan-400">
              EXAM_QUESTIONS
            </code>{' '}
            กรุณาลองอีกครั้งเมื่อชุดข้อสอบโหลดเรียบร้อย
          </p>
        </Card>
      ) : (
        <>
          {/* 3 Quick-Launch Presets */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card interactive className="flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="rose">Pearson VUE Style</Badge>
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    100 Q • 120 min
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Full Exam Simulation
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  จำลองบรรยากาศห้องสอบจริงครบสัดส่วน 20/20/25/10/15/10 เปิดโหมด Strict
                  No-Backtrack ห้ามย้อนกลับ และเฉลยหลังส่งข้อสอบเท่านั้น
                </p>
              </div>
              <Button
                variant="primary"
                className="mt-4 w-full"
                onClick={() => applyPreset('full', true)}
              >
                <Play className="h-4 w-4" />
                <span>เริ่ม Full Simulation</span>
              </Button>
            </Card>

            <Card interactive className="flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="cyan">Timed Sprint</Badge>
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    25 Q • 30 min
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Quick Sprint (25 ข้อ)
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  ฝึกจับเวลาแบบกระชับ 30 นาที กระจายครบทุกหมวดตามน้ำหนักจริง
                  เหมาะสำหรับซ้อมวันละชุดก่อนสอบจริง
                </p>
              </div>
              <Button
                variant="secondary"
                className="mt-4 w-full"
                onClick={() => applyPreset('sprint', true)}
              >
                <Play className="h-4 w-4" />
                <span>เริ่ม Quick Sprint</span>
              </Button>
            </Card>

            <Card interactive className="flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="emerald">Bilingual Tutor</Badge>
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    15 Q • เฉลยทันที
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Custom Tutor Mode
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  โหมดติวเข้ม เปิดดูคำแปลโจทย์และคำอธิบายเฉลยภาษาไทยได้ทันทีในแต่ละข้อ
                  พร้อมวิเคราะห์ตัวเลือกหลอกทุกข้อ
                </p>
              </div>
              <Button
                variant="outline"
                className="mt-4 w-full"
                onClick={() => applyPreset('tutor', true)}
              >
                <Play className="h-4 w-4" />
                <span>เริ่ม Tutor Mode</span>
              </Button>
            </Card>
          </section>

          {/* Custom Exam Builder */}
          <Card padding="lg" className="space-y-5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-5 w-5 text-cyan-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                ปรับแต่งชุดข้อสอบด้วยตัวเอง (Custom Exam Builder)
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Mode & Options */}
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    รูปแบบการสอบ (Delivery Mode)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        {
                          id: 'exam',
                          title: 'Exam Simulation',
                          desc: 'เฉลยหลังส่งข้อสอบ',
                        },
                        {
                          id: 'tutor',
                          title: 'Tutor Mode',
                          desc: 'เปิดดูเฉลยไทยทันที',
                        },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, mode: m.id }))
                        }
                        className={[
                          'cursor-pointer rounded-xl border p-3 text-left transition-all',
                          config.mode === m.id
                            ? 'border-cyan-500 bg-cyan-500/15 text-cyan-900 dark:text-cyan-200'
                            : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300',
                        ].join(' ')}
                      >
                        <p className="text-sm font-semibold">{m.title}</p>
                        <p className="text-xs opacity-80">{m.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="exam-question-count"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      จำนวนข้อสอบ
                    </label>
                    <select
                      id="exam-question-count"
                      value={config.questionCount}
                      onChange={(event) =>
                        setConfig((prev) => ({
                          ...prev,
                          questionCount: Number(event.target.value),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      {[10, 15, 25, 50, 100].map((count) => (
                        <option key={count} value={count}>
                          {count} ข้อ
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="exam-duration-min"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      เวลาสอบ (นาที)
                    </label>
                    <select
                      id="exam-duration-min"
                      value={config.durationMinutes}
                      onChange={(event) =>
                        setConfig((prev) => ({
                          ...prev,
                          durationMinutes: Number(event.target.value),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    >
                      {[15, 25, 30, 60, 90, 120].map((mins) => (
                        <option key={mins} value={mins}>
                          {mins} นาที
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Strict No-Backtrack Toggle */}
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                  <input
                    type="checkbox"
                    checked={config.strictNoBacktrack}
                    onChange={(event) =>
                      setConfig((prev) => ({
                        ...prev,
                        strictNoBacktrack: event.target.checked,
                      }))
                    }
                    className="mt-1 h-4 w-4 accent-cyan-500"
                  />
                  <div className="space-y-0.5">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-amber-900 dark:text-amber-200">
                      <ShieldAlert className="h-4 w-4 text-amber-500" />
                      Pearson VUE Strict No-Backtrack Mode
                    </p>
                    <p className="text-xs leading-relaxed text-amber-800/90 dark:text-amber-300/90">
                      จำลองกฎห้องสอบจริงของ Cisco: เมื่อกดผ่านไปข้อถัดไปจะไม่สามารถย้อนกลับมาแก้ไขข้อก่อนหน้าได้
                    </p>
                  </div>
                </label>
              </div>

              {/* Domain Multi-Select Pills */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    เลือกหมวดเนื้อหา (Domain Filter)
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, domainFilter: 'all' }))
                    }
                    className="cursor-pointer text-xs font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
                  >
                    เลือกทั้งหมด 6 หมวด
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {CCNA_DOMAIN_META.map((domain) => {
                    const isSelected =
                      config.domainFilter === 'all' ||
                      config.domainFilter.includes(domain.id);
                    const countInDomain = EXAM_QUESTIONS.filter(
                      (q) => q.domainId === domain.id,
                    ).length;

                    return (
                      <button
                        key={domain.id}
                        type="button"
                        onClick={() => toggleDomainInFilter(domain.id)}
                        className={[
                          'flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-all',
                          isSelected
                            ? 'border-cyan-500/70 bg-cyan-500/10 text-slate-900 dark:text-slate-100'
                            : 'border-slate-200 bg-slate-50/70 text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400',
                        ].join(' ')}
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] font-semibold text-cyan-700 dark:text-cyan-300">
                            D{domain.id} • Weight {domain.weightPercent}%
                          </p>
                          <p className="truncate text-xs font-medium">
                            {domain.titleEn}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-slate-500">
                          {countInDomain} ข้อ
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    พร้อมสุ่มข้อสอบ{' '}
                    <strong className="font-mono text-slate-900 dark:text-slate-100">
                      {Math.min(config.questionCount, poolCountForConfig)}
                    </strong>{' '}
                    ข้อ (จากคลังที่เลือก {poolCountForConfig} ข้อ)
                  </div>
                  <Button
                    variant="primary"
                    disabled={poolCountForConfig === 0}
                    onClick={() => launchFromConfig(config)}
                  >
                    <Play className="h-4 w-4" />
                    <span>เริ่มสอบชุดที่ปรับแต่ง</span>
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* Recent Exam History */}
          {progress.examHistory.length > 0 && (
            <Card padding="md">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                ประวัติการสอบล่าสุด ({progress.examHistory.length} ครั้ง)
              </h3>
              <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
                {progress.examHistory.slice(0, 5).map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={attempt.passed ? 'emerald' : 'rose'}>
                        {attempt.passed ? 'PASS' : 'FAIL'}
                      </Badge>
                      <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                        {attempt.scaledScore}/1000
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        ({attempt.correctCount}/{attempt.totalQuestions} ข้อ •{' '}
                        {attempt.mode === 'exam' ? 'Exam' : 'Tutor'})
                      </span>
                    </div>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {new Date(attempt.completedAt).toLocaleString('th-TH', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
