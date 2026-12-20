import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Lightbulb,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  ProgressBar,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { EXAM_QUESTIONS } from '../data/exams';
import { FLASHCARDS } from '../data/flashcards';
import type {
  ExamQuestion,
  FlashcardCategory,
  FlashcardConfidence,
  FlashcardItem,
} from '../types';

type DeckFilter = 'all' | FlashcardCategory | 'wrong-answers';

const CATEGORY_TABS: ReadonlyArray<{ id: DeckFilter; label: string }> = [
  { id: 'all', label: 'ทั้งหมด (All)' },
  { id: 'ports', label: 'Ports & Protocols' },
  { id: 'admin-distance', label: 'Admin Distance' },
  { id: 'syslog', label: 'Syslog Levels' },
  { id: 'ipv6', label: 'IPv6' },
  { id: 'cli', label: 'Cisco CLI' },
  { id: 'wireless', label: 'Wireless' },
  { id: 'automation', label: 'Automation / SDN' },
  { id: 'security', label: 'Security' },
  { id: 'wrong-answers', label: 'ข้อสอบที่เคยตอบผิด (Wrong Answers Deck)' },
];

const CONFIDENCE_META: Record<
  FlashcardConfidence,
  { label: string; badgeVariant: 'rose' | 'amber' | 'emerald' }
> = {
  again: { label: 'ทบทวนอีก (Again)', badgeVariant: 'rose' },
  good: { label: 'พอจำได้ (Good)', badgeVariant: 'amber' },
  mastered: { label: 'แม่นแล้ว (Mastered)', badgeVariant: 'emerald' },
};

function formatCorrectAnswerSummary(question: ExamQuestion): string {
  if (question.type === 'drag-drop' && question.dragDropPairs) {
    return question.dragDropPairs
      .map((pair) => `${pair.left} → ${pair.right}`)
      .join(' | ');
  }
  const options = question.options ?? [];
  const indices = question.correctIndices ?? [];
  return indices
    .map((idx) => `${String.fromCharCode(65 + idx)}. ${options[idx] ?? ''}`)
    .join('\n');
}

export function FlashcardsPage() {
  const { progress, setFlashcardConfidence, removeMissedQuestion } =
    useProgress();

  const [activeFilter, setActiveFilter] = useState<DeckFilter>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const missedQuestions = useMemo(() => {
    const missedSet = new Set(progress.missedQuestionIds);
    return EXAM_QUESTIONS.filter((q) => missedSet.has(q.id));
  }, [progress.missedQuestionIds]);

  const activeFlashcards: FlashcardItem[] = useMemo(() => {
    if (activeFilter === 'wrong-answers') {
      return [];
    }
    if (activeFilter === 'all') {
      return FLASHCARDS;
    }
    return FLASHCARDS.filter((card) => card.category === activeFilter);
  }, [activeFilter]);

  const deckLength =
    activeFilter === 'wrong-answers'
      ? missedQuestions.length
      : activeFlashcards.length;

  const safeIndex = deckLength > 0 ? Math.min(cardIndex, deckLength - 1) : 0;

  const currentFlashcard =
    activeFilter !== 'wrong-answers' ? activeFlashcards[safeIndex] : undefined;
  const currentMissedQuestion =
    activeFilter === 'wrong-answers' ? missedQuestions[safeIndex] : undefined;

  // Reset card index & flip state when switching deck
  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
  }, [activeFilter]);

  const goPrev = useCallback(() => {
    if (deckLength === 0) {
      return;
    }
    setCardIndex((prev) => (prev > 0 ? prev - 1 : deckLength - 1));
    setIsFlipped(false);
  }, [deckLength]);

  const goNext = useCallback(() => {
    if (deckLength === 0) {
      return;
    }
    setCardIndex((prev) => (prev + 1 < deckLength ? prev + 1 : 0));
    setIsFlipped(false);
  }, [deckLength]);

  const handleRateConfidence = useCallback(
    (confidence: FlashcardConfidence) => {
      if (!currentFlashcard) {
        return;
      }
      setFlashcardConfidence(currentFlashcard.id, confidence);
      if (deckLength > 1) {
        setCardIndex((prev) => (prev + 1 < deckLength ? prev + 1 : 0));
        setIsFlipped(false);
      }
    },
    [currentFlashcard, setFlashcardConfidence, deckLength],
  );

  // Keyboard shortcuts: Space to flip, 1/2/3 confidence, ArrowLeft/ArrowRight navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        setIsFlipped((prev) => !prev);
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
        return;
      }

      if (activeFilter !== 'wrong-answers' && currentFlashcard) {
        if (event.key === '1') {
          event.preventDefault();
          handleRateConfidence('again');
        } else if (event.key === '2') {
          event.preventDefault();
          handleRateConfidence('good');
        } else if (event.key === '3') {
          event.preventDefault();
          handleRateConfidence('mastered');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFilter, currentFlashcard, goNext, goPrev, handleRateConfidence]);

  // Mastery counters for current standard deck
  const masteryStats = useMemo(() => {
    const pool = activeFilter === 'wrong-answers' ? FLASHCARDS : activeFlashcards;
    let mastered = 0;
    let good = 0;
    let again = 0;
    for (const card of pool) {
      const state = progress.flashcardStates[card.id]?.confidence;
      if (state === 'mastered') mastered += 1;
      else if (state === 'good') good += 1;
      else if (state === 'again') again += 1;
    }
    return {
      total: pool.length,
      mastered,
      good,
      again,
      percent: pool.length > 0 ? Math.round((mastered / pool.length) * 100) : 0,
    };
  }, [activeFilter, activeFlashcards, progress.flashcardStates]);

  const currentConfidence = currentFlashcard
    ? progress.flashcardStates[currentFlashcard.id]?.confidence
    : undefined;

  return (
    <div className="space-y-6">
      {/* Header & Mastery Counter */}
      <Card padding="lg" className="noc-grid-bg">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan">Active Recall Flashcards</Badge>
              <Badge variant="amber" className="font-mono">
                ข้อผิดรอทบทวน: {missedQuestions.length} ข้อ
              </Badge>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Flashcards ท่องจำ & คลังทบทวนข้อสอบที่เคยตอบผิด
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              ฝึกความจำระยะยาวสำหรับ Port Numbers, Administrative Distance, Syslog Severity,
              IPv6, คำสั่ง CLI และทบทวนข้อสอบที่เคยตอบผิดจาก Mock Exam แบบอัตโนมัติ
            </p>
          </div>

          <div className="w-full max-w-sm space-y-2 rounded-xl border border-slate-200/80 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/75">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                ความแม่นยำ (Mastered)
              </span>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                {masteryStats.mastered} / {masteryStats.total} ({masteryStats.percent}%)
              </span>
            </div>
            <ProgressBar value={masteryStats.percent} tone="emerald" />
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Again: {masteryStats.again}</span>
              <span>Good: {masteryStats.good}</span>
              <span>Mastered: {masteryStats.mastered}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Category Filter Tabs */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="หมวดหมู่ Flashcards"
      >
        {CATEGORY_TABS.map((tab) => {
          const isSelected = activeFilter === tab.id;
          const count =
            tab.id === 'all'
              ? FLASHCARDS.length
              : tab.id === 'wrong-answers'
                ? missedQuestions.length
                : FLASHCARDS.filter((c) => c.category === tab.id).length;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveFilter(tab.id)}
              className={[
                'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all',
                isSelected
                  ? tab.id === 'wrong-answers'
                    ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:border-amber-400 dark:text-amber-200'
                    : 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:border-cyan-400 dark:text-cyan-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-500/50 dark:border-slate-800 dark:bg-[#11192c] dark:text-slate-300',
              ].join(' ')}
            >
              <span>{tab.label}</span>
              <span className="rounded-md bg-slate-900/10 px-1.5 py-0.5 font-mono text-[10px] dark:bg-white/10">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Flashcard Stage */}
      {deckLength === 0 ? (
        <Card padding="lg" className="mx-auto max-w-2xl py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {activeFilter === 'wrong-answers' ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-500" />
            ) : (
              <Layers className="h-6 w-6 text-cyan-500" />
            )}
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {activeFilter === 'wrong-answers'
              ? 'ยอดเยี่ยม! ไม่มีข้อสอบที่ตอบผิดค้างอยู่'
              : 'ยังไม่มีการ์ดในหมวดหมู่นี้'}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            {activeFilter === 'wrong-answers'
              ? 'เมื่อคุณทำ Mock Exam แล้วมีข้อที่ตอบผิด ระบบจะนำมาสร้างเป็น Wrong Answers Deck ให้ทบทวนอัตโนมัติที่นี่'
              : 'เลือกหมวดหมู่อื่นด้านบนเพื่อเริ่มฝึก Active Recall'}
          </p>
        </Card>
      ) : (
        <div className="mx-auto max-w-3xl space-y-4">
          {/* Card Progress Bar */}
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <span className="font-mono font-semibold">
              การ์ดที่ {safeIndex + 1} / {deckLength}
            </span>
            <span className="hidden sm:inline font-mono text-[11px]">
              คีย์ลัด: <kbd className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-800">Space</kbd> พลิกการ์ด •{' '}
              <kbd className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-800">←/→</kbd> เปลี่ยนใบ
              {activeFilter !== 'wrong-answers' && (
                <>
                  {' '}• <kbd className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-800">1</kbd>{' '}
                  <kbd className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-800">2</kbd>{' '}
                  <kbd className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-800">3</kbd> ประเมินความจำ
                </>
              )}
            </span>
          </div>

          {/* Interactive Flip Card */}
          <div
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            onClick={() => setIsFlipped((prev) => !prev)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
            className="cursor-pointer select-none focus:outline-none"
          >
            <Card
              padding="lg"
              className={[
                'min-h-[300px] transition-all duration-200',
                isFlipped
                  ? 'border-cyan-500/60 bg-gradient-to-br from-cyan-500/5 via-white to-emerald-500/5 dark:from-cyan-500/10 dark:via-[#11192c] dark:to-emerald-500/5'
                  : 'hover:border-cyan-500/50',
              ].join(' ')}
            >
              {/* Standard Flashcard Rendering */}
              {currentFlashcard && (
                <div className="flex h-full min-h-[250px] flex-col justify-between gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="cyan" className="font-mono">
                        Domain {currentFlashcard.domainId}
                      </Badge>
                      <Badge variant="slate">{currentFlashcard.category}</Badge>
                      {currentConfidence && (
                        <Badge
                          variant={
                            CONFIDENCE_META[currentConfidence].badgeVariant
                          }
                        >
                          {CONFIDENCE_META[currentConfidence].label}
                        </Badge>
                      )}
                    </div>
                    <Badge variant={isFlipped ? 'emerald' : 'default'}>
                      {isFlipped ? 'คำตอบ (Back)' : 'คำถาม (Front)'}
                    </Badge>
                  </div>

                  {!isFlipped ? (
                    <div className="my-auto space-y-3 py-6 text-center">
                      <p className="font-mono text-xl font-bold leading-snug text-slate-900 sm:text-2xl dark:text-slate-100">
                        {currentFlashcard.frontEn}
                      </p>
                      {currentFlashcard.frontHintTh && (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          คำใบ้: {currentFlashcard.frontHintTh}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div
                      className="space-y-4 py-2"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <p className="font-mono text-sm font-semibold text-cyan-700 dark:text-cyan-300">
                        {currentFlashcard.frontEn}
                      </p>
                      <p className="whitespace-pre-line text-base leading-relaxed text-slate-800 dark:text-slate-100">
                        {currentFlashcard.backTh}
                      </p>
                      {currentFlashcard.cliExample && (
                        <CodeBlock
                          title="Cisco IOS Reference"
                          language="cisco-ios"
                          code={currentFlashcard.cliExample}
                        />
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>
                      คลิกที่การ์ดหรือกด Space เพื่อ
                      {isFlipped ? 'กลับด้านคำถาม' : 'เปิดดูคำตอบ'}
                    </span>
                  </div>
                </div>
              )}

              {/* Wrong Answers Deck Card Rendering */}
              {currentMissedQuestion && (
                <div className="flex h-full min-h-[250px] flex-col justify-between gap-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="amber">
                        <AlertCircle className="h-3 w-3" />
                        Wrong Answers Deck
                      </Badge>
                      <Badge variant="cyan" className="font-mono">
                        Domain {currentMissedQuestion.domainId} •{' '}
                        {currentMissedQuestion.id}
                      </Badge>
                    </div>
                    <Badge variant={isFlipped ? 'emerald' : 'default'}>
                      {isFlipped ? 'เฉลยละเอียด (Back)' : 'โจทย์ (Front)'}
                    </Badge>
                  </div>

                  {!isFlipped ? (
                    <div className="space-y-3 py-3">
                      <p className="text-base font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                        {currentMissedQuestion.questionEn}
                      </p>
                      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
                        {currentMissedQuestion.questionTh}
                      </p>
                      {currentMissedQuestion.cliExhibit && (
                        <div onClick={(event) => event.stopPropagation()}>
                          <CodeBlock
                            title={`${currentMissedQuestion.cliExhibit.deviceName}# ${currentMissedQuestion.cliExhibit.command}`}
                            language="cisco-ios"
                            code={currentMissedQuestion.cliExhibit.output}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className="space-y-3 py-2"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                          คำตอบที่ถูกต้อง
                        </p>
                        <p className="mt-1 whitespace-pre-line font-mono text-xs font-semibold text-emerald-950 sm:text-sm dark:text-emerald-100">
                          {formatCorrectAnswerSummary(currentMissedQuestion)}
                        </p>
                      </div>

                      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {currentMissedQuestion.explanationTh}
                      </p>

                      <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        <span>
                          <strong>Exam Tip:</strong>{' '}
                          {currentMissedQuestion.examTipTh}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>
                      คลิกที่การ์ดหรือกด Space เพื่อ
                      {isFlipped ? 'กลับไปดูโจทย์' : 'เปิดดูเฉลยละเอียด'}
                    </span>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Action Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" onClick={goPrev}>
              <ChevronLeft className="h-4 w-4" />
              <span>ก่อนหน้า</span>
            </Button>

            {activeFilter !== 'wrong-answers' && currentFlashcard ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRateConfidence('again')}
                  className="border-rose-500/40 text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                >
                  <span className="font-mono text-[11px]">[1]</span> Again
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRateConfidence('good')}
                  className="border-amber-500/40 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300"
                >
                  <span className="font-mono text-[11px]">[2]</span> Good
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleRateConfidence('mastered')}
                  className="bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
                >
                  <span className="font-mono text-[11px]">[3]</span> Mastered
                </Button>
              </div>
            ) : currentMissedQuestion ? (
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  removeMissedQuestion(currentMissedQuestion.id);
                  setIsFlipped(false);
                }}
                className="bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-emerald-500 dark:text-slate-950"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>จำได้แม่นแล้ว (ลบออกจากข้อผิด)</span>
              </Button>
            ) : null}

            <Button variant="outline" onClick={goNext}>
              <span>ถัดไป</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
