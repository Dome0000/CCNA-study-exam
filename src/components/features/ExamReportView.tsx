import { useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type {
  ExamAnswerRecord,
  ExamAttemptSummary,
  ExamQuestion,
} from '../../types';
import { CCNA_DOMAIN_META } from '../../lib/domains';
import { PASSING_SCALED_SCORE } from '../../lib/examScoring';
import { Badge, Button, Card, CodeBlock, ProgressBar } from '../ui';
import { DragDropQuestion } from './DragDropQuestion';

export interface ExamReportViewProps {
  summary: ExamAttemptSummary;
  questions: readonly ExamQuestion[];
  answers: Readonly<Record<string, ExamAnswerRecord>>;
  bookmarkedIds: readonly string[];
  onToggleBookmark: (questionId: string) => void;
  onStartNewExam: () => void;
  onRetryMissed?: () => void;
}

type ReviewFilter = 'all' | 'incorrect' | 'bookmarked';

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins} นาที ${secs} วินาที`;
}

export function ExamReportView({
  summary,
  questions,
  answers,
  bookmarkedIds,
  onToggleBookmark,
  onStartNewExam,
  onRetryMissed,
}: ExamReportViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const bookmarkedSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);
  const missedSet = useMemo(
    () => new Set(summary.missedQuestionIds),
    [summary.missedQuestionIds],
  );

  const filteredQuestions = useMemo(() => {
    if (filter === 'incorrect') {
      return questions.filter((q) => missedSet.has(q.id));
    }
    if (filter === 'bookmarked') {
      return questions.filter((q) => bookmarkedSet.has(q.id));
    }
    return questions;
  }, [filter, questions, missedSet, bookmarkedSet]);

  const rawPercent =
    summary.totalQuestions > 0
      ? Math.round((summary.correctCount / summary.totalQuestions) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Top Result Hero */}
      <Card padding="lg" className="noc-grid-bg relative overflow-hidden">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={summary.passed ? 'emerald' : 'rose'}>
                {summary.passed ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    PASS (ผ่านเกณฑ์ {PASSING_SCALED_SCORE}+)
                  </>
                ) : (
                  <>
                    <XCircle className="h-3.5 w-3.5" />
                    NOT PASSED (เกณฑ์ผ่าน {PASSING_SCALED_SCORE}/1000)
                  </>
                )}
              </Badge>
              <Badge variant="cyan">
                {summary.mode === 'exam' ? 'Exam Simulation' : 'Tutor Mode'}
              </Badge>
              <Badge variant="slate">
                <Clock className="h-3 w-3" />
                {formatDuration(summary.durationSec)}
              </Badge>
            </div>

            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              รายงานผลสอบ CCNA 200-301 v1.1 Score Report
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              ตอบถูก <strong className="font-mono">{summary.correctCount}</strong> จาก{' '}
              <strong className="font-mono">{summary.totalQuestions}</strong> ข้อ ({rawPercent}%)
              — ข้อที่ตอบผิดจำนวน{' '}
              <strong className="font-mono text-rose-600 dark:text-rose-400">
                {summary.missedQuestionIds.length}
              </strong>{' '}
              ข้อถูกเพิ่มเข้าสู่ Wrong Answers Deck ในหน้า Flashcards อัตโนมัติแล้ว
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button variant="primary" onClick={onStartNewExam}>
                <RotateCcw className="h-4 w-4" />
                <span>เริ่มสอบชุดใหม่</span>
              </Button>
              {onRetryMissed && summary.missedQuestionIds.length > 0 && (
                <Button variant="outline" onClick={onRetryMissed}>
                  <span>ฝึกซ้ำเฉพาะข้อที่ผิด ({summary.missedQuestionIds.length} ข้อ)</span>
                </Button>
              )}
            </div>
          </div>

          {/* Scaled Score Gauge */}
          <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white/90 px-7 py-5 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900/90">
            <Award
              className={[
                'h-7 w-7',
                summary.passed ? 'text-emerald-500' : 'text-amber-500',
              ].join(' ')}
            />
            <span className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Scaled Score
            </span>
            <p
              className={[
                'mt-0.5 font-mono text-4xl font-bold',
                summary.passed
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400',
              ].join(' ')}
            >
              {summary.scaledScore}
            </p>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              / 1000 (Pass: {PASSING_SCALED_SCORE})
            </span>
            <div className="mt-3 w-40">
              <ProgressBar
                value={summary.scaledScore - 300}
                max={700}
                size="sm"
                tone={summary.passed ? 'emerald' : 'rose'}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Domain-by-Domain Performance Breakdown */}
      <Card>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          คะแนนรายหมวด (Domain Breakdown)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          วิเคราะห์จุดแข็งและจุดที่ควรทบทวนตามสัดส่วนข้อสอบ CCNA 200-301 v1.1
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {CCNA_DOMAIN_META.map((domain) => {
            const stat = summary.domainBreakdown[domain.id];
            const pct =
              stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
            const tone =
              stat.total === 0
                ? 'cyan'
                : pct >= 75
                  ? 'emerald'
                  : pct >= 50
                    ? 'amber'
                    : 'rose';

            return (
              <div
                key={domain.id}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                      Domain {domain.id} ({domain.weightPercent}%)
                    </span>
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {domain.titleEn}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {stat.total > 0 ? `${stat.correct}/${stat.total} (${pct}%)` : '—'}
                  </span>
                </div>
                <ProgressBar value={pct} max={100} size="sm" tone={tone} />
              </div>
            );
          })}
        </div>
      </Card>

      {/* Filterable Detailed Bilingual Question Review */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              ทบทวนเฉลยละเอียดสองภาษา (Question Review)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              อธิบายเหตุผลทั้งตัวเลือกที่ถูกต้องและตัวเลือกที่ผิด พร้อม Exam Tip
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `ทั้งหมด (${questions.length})` },
                {
                  id: 'incorrect',
                  label: `ตอบผิด (${summary.missedQuestionIds.length})`,
                },
                {
                  id: 'bookmarked',
                  label: `ที่บุ๊กมาร์ก (${
                    questions.filter((q) => bookmarkedSet.has(q.id)).length
                  })`,
                },
              ] as const
            ).map((item) => (
              <Button
                key={item.id}
                size="sm"
                variant={filter === item.id ? 'primary' : 'outline'}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <Card className="py-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              ไม่มีข้อสอบในตัวกรองนี้
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((question, idx) => {
              const record = answers[question.id];
              const isCorrect = !missedSet.has(question.id);
              const isBookmarked = bookmarkedSet.has(question.id);

              return (
                <Card key={question.id} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={isCorrect ? 'emerald' : 'rose'}>
                        {isCorrect ? 'ถูกต้อง' : 'ตอบผิด / ไม่ได้ตอบ'}
                      </Badge>
                      <Badge variant="cyan">Domain {question.domainId}</Badge>
                      <Badge variant="slate" className="font-mono">
                        {question.id}
                      </Badge>
                      <Badge variant="default">{question.topicTag}</Badge>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(question.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-amber-500/50 hover:text-amber-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-amber-400"
                    >
                      {isBookmarked ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5 text-amber-500" />
                          <span>บุ๊กมาร์กแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          <span>บุ๊กมาร์ก</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Question Stem EN + TH */}
                  <div className="space-y-2">
                    <p className="text-sm font-semibold leading-relaxed text-slate-900 sm:text-base dark:text-slate-100">
                      <span className="mr-1.5 font-mono text-cyan-600 dark:text-cyan-400">
                        #{idx + 1}
                      </span>
                      {question.questionEn}
                    </p>
                    <p className="rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                      <span className="mr-1.5 font-semibold text-cyan-700 dark:text-cyan-300">
                        [คำแปลไทย]
                      </span>
                      {question.questionTh}
                    </p>
                  </div>

                  {question.cliExhibit && (
                    <CodeBlock
                      title={`${question.cliExhibit.deviceName}# ${question.cliExhibit.command}`}
                      language="cisco-ios"
                      code={question.cliExhibit.output}
                    />
                  )}

                  {/* Options or Drag-Drop Review */}
                  {question.type === 'drag-drop' && question.dragDropPairs ? (
                    <DragDropQuestion
                      questionId={question.id}
                      pairs={question.dragDropPairs}
                      mapping={record?.dragDropMapping ?? {}}
                      onChange={() => undefined}
                      disabled
                      showResult
                    />
                  ) : (
                    <div className="space-y-2">
                      {(question.options ?? []).map((option, optIdx) => {
                        const isSelected =
                          record?.selectedIndices?.includes(optIdx) ?? false;
                        const isExpected =
                          question.correctIndices?.includes(optIdx) ?? false;

                        let optionClass =
                          'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-300';
                        if (isExpected) {
                          optionClass =
                            'border-emerald-500/60 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                        } else if (isSelected && !isExpected) {
                          optionClass =
                            'border-rose-500/60 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                        }

                        return (
                          <div
                            key={optIdx}
                            className={[
                              'flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm',
                              optionClass,
                            ].join(' ')}
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 font-mono text-xs font-bold">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span className="leading-relaxed">{option}</span>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium">
                              {isSelected && (
                                <span className="rounded bg-slate-900/10 px-1.5 py-0.5 dark:bg-white/10">
                                  คุณเลือก
                                </span>
                              )}
                              {isExpected && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                              )}
                              {isSelected && !isExpected && (
                                <XCircle className="h-4 w-4 text-rose-500" />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Explanations & Exam Tip */}
                  <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                        คำอธิบายละเอียด (Thai Explanation)
                      </p>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {question.explanationTh}
                      </p>
                    </div>
                    <div className="border-t border-slate-200/80 pt-2.5 dark:border-slate-800">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        English Technical Rationale
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {question.explanationEn}
                      </p>
                    </div>
                    <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      <div>
                        <span className="font-semibold">Exam Tip / กับดักข้อสอบ: </span>
                        {question.examTipTh}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
