import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  HelpCircle,
  Network,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { DiagramRenderer } from '../components/diagrams';
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  ProgressBar,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { getDomainBySlug } from '../data/domains';
import { assetUrl } from '../lib/assets';

export function DomainDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const domain = getDomainBySlug(slug);

  const { progress, toggleSectionCompleted } = useProgress();
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [quizSelections, setQuizSelections] = useState<Record<string, number>>(
    {},
  );

  // Reset active section and mini-quiz state when switching domains
  useEffect(() => {
    setActiveSectionId(domain?.sections[0]?.id ?? '');
    setQuizSelections({});
    setCopiedCmd(null);
  }, [domain?.slug, domain?.sections]);

  const completedSet = useMemo(
    () => new Set(progress.completedSections),
    [progress.completedSections],
  );

  if (!domain) {
    return (
      <Card padding="lg" className="mx-auto max-w-xl text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          ไม่พบหมวดบทเรียนที่ต้องการ
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          ลิงก์หมวดบทเรียน &ldquo;{slug}&rdquo; ไม่ตรงกับ 6 หมวดของ CCNA 200-301 v1.1
        </p>
        <div className="mt-5">
          <Link to="/study">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              <span>กลับสู่คลังบทเรียน</span>
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const completedInDomain = domain.sections.filter((sec) =>
    completedSet.has(sec.id),
  ).length;
  const domainPercent =
    domain.sections.length > 0
      ? Math.round((completedInDomain / domain.sections.length) * 100)
      : 0;

  const activeSection =
    domain.sections.find((sec) => sec.id === activeSectionId) ??
    domain.sections[0];

  const handleCopyCommand = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedCmd(command);
      window.setTimeout(() => setCopiedCmd(null), 1600);
    } catch {
      setCopiedCmd(null);
    }
  };

  const answeredQuizCount = Object.keys(quizSelections).length;
  const correctQuizCount = domain.miniQuiz.filter(
    (q) => quizSelections[q.id] === q.correctIndex,
  ).length;

  return (
    <div className="space-y-6">
      {/* Breadcrumb Back Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/study"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>กลับไปหน้า Study Hub</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('diagrams-section')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
            className="cursor-pointer hover:text-cyan-500"
          >
            Interactive Diagrams
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('cheatsheet-section')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
            className="cursor-pointer hover:text-cyan-500"
          >
            IOS Cheat Sheet
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('miniquiz-section')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
            className="cursor-pointer hover:text-cyan-500"
          >
            Mini-Quiz ({domain.miniQuiz.length})
          </button>
        </div>
      </div>

      {/* Domain Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 shadow-md dark:border-slate-800/90">
        <img
          src={assetUrl(domain.heroImage)}
          alt={`${domain.titleEn} banner`}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070d1b]/95 via-[#0b1428]/85 to-[#0b1428]/70" />

        <div className="relative z-10 flex flex-col gap-5 p-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan" className="font-mono">
                Domain {domain.id}
              </Badge>
              <Badge variant="emerald" className="font-mono">
                Exam Weight {domain.weightPercent}%
              </Badge>
              <Badge variant="slate" className="border-slate-700 bg-slate-900/80 text-slate-300">
                <Clock className="h-3 w-3" />~{domain.estimatedMinutes} นาที
              </Badge>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {domain.titleEn}
            </h2>
            <p className="text-sm font-medium text-cyan-300 sm:text-base">
              {domain.titleTh}
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              {domain.descriptionTh}
            </p>
          </div>

          <div className="w-full max-w-xs space-y-2 rounded-xl border border-slate-700/80 bg-slate-950/80 p-4 backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs text-slate-200">
              <span>ความคืบหน้าหมวดนี้</span>
              <span className="font-mono font-semibold text-cyan-300">
                {completedInDomain}/{domain.sections.length} หัวข้อ · {domainPercent}%
              </span>
            </div>
            <ProgressBar
              value={domainPercent}
              tone={domainPercent === 100 && domain.sections.length > 0 ? 'emerald' : 'cyan'}
            />
          </div>
        </div>
      </section>

      {/* Main Study Reader: Section Navigation + Lesson Content */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sticky Section Navigation Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <Card padding="sm" className="lg:sticky lg:top-20">
            <div className="mb-3 flex items-center gap-2 px-1">
              <BookOpen className="h-4 w-4 text-cyan-500" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                สารบัญบทเรียน ({domain.sections.length})
              </h3>
            </div>

            {domain.sections.length === 0 ? (
              <p className="px-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                เนื้อหาบทเรียนของหมวดนี้กำลังเตรียมพร้อมใช้งาน
              </p>
            ) : (
              <nav aria-label="หัวข้อบทเรียน" className="space-y-1.5">
                {domain.sections.map((section, idx) => {
                  const isActive = activeSection?.id === section.id;
                  const isDone = completedSet.has(section.id);

                  return (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => setActiveSectionId(section.id)}
                      className={[
                        'flex w-full cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-all',
                        isActive
                          ? 'border-cyan-500/60 bg-cyan-500/10 text-cyan-800 dark:border-cyan-400/50 dark:bg-cyan-500/15 dark:text-cyan-200'
                          : 'border-transparent bg-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70',
                      ].join(' ')}
                    >
                      <span className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-400 font-mono text-[10px]">
                            {idx + 1}
                          </span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold leading-snug">
                          {section.titleEn}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                          {section.titleTh}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </nav>
            )}
          </Card>
        </aside>

        {/* Active Lesson Reader */}
        <div className="space-y-6 lg:col-span-8 xl:col-span-9">
          {activeSection ? (
            <Card padding="lg" className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="space-y-1">
                  <Badge variant="cyan" className="font-mono text-[11px]">
                    Section {domain.sections.findIndex((s) => s.id === activeSection.id) + 1} /{' '}
                    {domain.sections.length}
                  </Badge>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {activeSection.titleEn}
                  </h3>
                  <p className="text-sm font-medium text-cyan-700 dark:text-cyan-300">
                    {activeSection.titleTh}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant={completedSet.has(activeSection.id) ? 'secondary' : 'primary'}
                  onClick={() => toggleSectionCompleted(activeSection.id)}
                  className={
                    completedSet.has(activeSection.id)
                      ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300'
                      : ''
                  }
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {completedSet.has(activeSection.id)
                      ? 'เรียนจบแล้ว (คลิกเพื่อยกเลิก)'
                      : 'ทำเครื่องหมายว่าเรียนจบแล้ว'}
                  </span>
                </Button>
              </div>

              {/* Thai Summary */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  ภาพรวมแนวคิดสำคัญ (Concept Summary)
                </h4>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-[15px] dark:text-slate-300">
                  {activeSection.summaryTh}
                </p>
              </div>

              {/* Key Points */}
              {activeSection.keyPointsTh.length > 0 && (
                <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    ประเด็นสำคัญที่ออกสอบบ่อย (Key Exam Points)
                  </h4>
                  <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {activeSection.keyPointsTh.map((point, index) => (
                      <li key={index} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Code Example */}
              {activeSection.codeExample && (
                <CodeBlock
                  title={activeSection.codeExample.title}
                  language={activeSection.codeExample.language}
                  code={activeSection.codeExample.snippet}
                />
              )}

              {/* Styled Comparison Table */}
              {activeSection.comparisonTable && (
                <div className="space-y-2.5">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {activeSection.comparisonTable.titleTh}
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-xs sm:text-sm dark:divide-slate-800">
                      <thead className="bg-slate-100/90 dark:bg-slate-900/90">
                        <tr>
                          {activeSection.comparisonTable.headers.map((header, idx) => (
                            <th
                              key={idx}
                              className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-[#11192c]">
                        {activeSection.comparisonTable.rows.map((row, rowIdx) => (
                          <tr
                            key={rowIdx}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-900/50"
                          >
                            {row.map((cell, cellIdx) => (
                              <td
                                key={cellIdx}
                                className={[
                                  'px-4 py-2.5 leading-relaxed text-slate-700 dark:text-slate-300',
                                  cellIdx === 0 ? 'font-medium text-slate-900 dark:text-slate-100' : '',
                                ].join(' ')}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Amber Exam Traps Callouts */}
              {activeSection.examTraps && activeSection.examTraps.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-4 w-4" />
                    <h4 className="text-sm font-semibold">
                      Exam Traps (กับดักข้อสอบที่คนมักพลาด)
                    </h4>
                  </div>
                  <div className="space-y-3">
                    {activeSection.examTraps.map((trap, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm leading-relaxed"
                      >
                        <p className="font-semibold text-amber-900 dark:text-amber-200">
                          {trap.titleTh}
                        </p>
                        <p className="mt-1.5 text-xs text-rose-800 dark:text-rose-300 sm:text-sm">
                          <strong>ความเข้าใจผิด:</strong> {trap.misconceptionTh}
                        </p>
                        <p className="mt-1 text-xs text-emerald-900 dark:text-emerald-300 sm:text-sm">
                          <strong>ข้อเท็จจริงตามมาตรฐาน Cisco:</strong> {trap.realityTh}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prev / Next Section Controls */}
              {domain.sections.length > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  {(() => {
                    const currentIdx = domain.sections.findIndex(
                      (s) => s.id === activeSection.id,
                    );
                    const prevSec = domain.sections[currentIdx - 1];
                    const nextSec = domain.sections[currentIdx + 1];
                    return (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!prevSec}
                          onClick={() => {
                            if (prevSec) {
                              setActiveSectionId(prevSec.id);
                            }
                          }}
                        >
                          ← หัวข้อก่อนหน้า
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={!nextSec}
                          onClick={() => {
                            if (nextSec) {
                              setActiveSectionId(nextSec.id);
                            }
                          }}
                        >
                          หัวข้อถัดไป →
                        </Button>
                      </>
                    );
                  })()}
                </div>
              )}
            </Card>
          ) : (
            <Card padding="lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                ยังไม่มีหัวข้อบทเรียนในหมวดนี้
              </p>
            </Card>
          )}

          {/* Embedded Interactive SVG Diagrams */}
          <section id="diagrams-section" className="space-y-3">
            <div className="flex items-center gap-2">
              <Network className="h-5 w-5 text-cyan-500" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                แผนภาพเครือข่ายแบบโต้ตอบ (Interactive Network Diagrams)
              </h3>
            </div>
            <div className="space-y-4">
              {domain.diagramIds.map((diagramId) => (
                <DiagramRenderer key={diagramId} diagramId={diagramId} />
              ))}
            </div>
          </section>

          {/* Copyable Cisco IOS Cheat Sheet */}
          <section id="cheatsheet-section" className="space-y-3">
            <div className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-emerald-500" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Cisco IOS Cheat Sheet — Domain {domain.id}
              </h3>
            </div>

            {domain.cheatSheet.length === 0 ? (
              <Card>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  กำลังโหลดรายการคำสั่ง Cheat Sheet สำหรับหมวดนี้
                </p>
              </Card>
            ) : (
              <Card padding="none" className="overflow-hidden">
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {domain.cheatSheet.map((item, idx) => {
                    const isCopied = copiedCmd === item.command;
                    return (
                      <div
                        key={`${item.command}-${idx}`}
                        className="flex flex-col gap-2.5 p-4 sm:flex-row sm:items-start sm:justify-between"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <code className="rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-medium text-cyan-300">
                              {item.command}
                            </code>
                            <Badge variant="slate" className="font-mono text-[10px]">
                              {item.mode}
                            </Badge>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
                            {item.descriptionTh}
                          </p>
                          {item.example && (
                            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                              ตัวอย่าง: <span className="text-emerald-600 dark:text-emerald-400">{item.example}</span>
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => void handleCopyCommand(item.example ?? item.command)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 self-start rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs text-slate-600 transition-colors hover:border-cyan-500/50 hover:text-cyan-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-cyan-300"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}
          </section>

          {/* End-of-Domain 5-Question Mini-Quiz */}
          <section id="miniquiz-section" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-cyan-500" />
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    แบบทดสอบท้ายหมวด (Domain Mini-Quiz)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    ทดสอบความเข้าใจทันทีพร้อมเฉลยภาษาไทยละเอียด
                  </p>
                </div>
              </div>

              {answeredQuizCount > 0 && (
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      correctQuizCount === domain.miniQuiz.length
                        ? 'emerald'
                        : 'cyan'
                    }
                    className="font-mono"
                  >
                    คะแนน: {correctQuizCount} / {domain.miniQuiz.length}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setQuizSelections({})}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>ทำใหม่</span>
                  </Button>
                </div>
              )}
            </div>

            {domain.miniQuiz.length === 0 ? (
              <Card>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  กำลังโหลดคำถาม Mini-Quiz สำหรับหมวดนี้
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {domain.miniQuiz.map((question, qIdx) => {
                  const selected = quizSelections[question.id];
                  const isAnswered = selected !== undefined;
                  const isCorrect = selected === question.correctIndex;

                  return (
                    <Card key={question.id} className="space-y-3.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="cyan" className="font-mono text-[11px]">
                            Q{qIdx + 1}
                          </Badge>
                          {isAnswered && (
                            <Badge variant={isCorrect ? 'emerald' : 'rose'}>
                              {isCorrect ? 'ถูกต้อง' : 'ยังไม่ถูก'}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100">
                          {question.questionEn}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {question.questionTh}
                        </p>
                      </div>

                      <div className="space-y-2">
                        {question.options.map((opt, optIdx) => {
                          const chosen = selected === optIdx;
                          const rightOpt = optIdx === question.correctIndex;

                          let btnClass =
                            'border-slate-200 bg-white text-slate-800 hover:border-cyan-500/60 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200';
                          if (isAnswered) {
                            if (rightOpt) {
                              btnClass =
                                'border-emerald-500/70 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200';
                            } else if (chosen && !rightOpt) {
                              btnClass =
                                'border-rose-500/70 bg-rose-500/10 text-rose-900 dark:text-rose-200';
                            } else {
                              btnClass =
                                'border-slate-200/70 bg-slate-50/50 text-slate-500 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-500';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={isAnswered}
                              onClick={() =>
                                setQuizSelections((prev) => ({
                                  ...prev,
                                  [question.id]: optIdx,
                                }))
                              }
                              className={[
                                'flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-all disabled:cursor-default',
                                btnClass,
                              ].join(' ')}
                            >
                              <span className="flex items-start gap-2">
                                <span className="font-mono text-xs font-bold">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span>{opt}</span>
                              </span>
                              {isAnswered && rightOpt && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                              )}
                              {isAnswered && chosen && !rightOpt && (
                                <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {isAnswered && (
                        <div className="flex items-start gap-2 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3 text-xs leading-relaxed text-slate-800 dark:text-cyan-100">
                          <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500" />
                          <p>{question.explanationTh}</p>
                        </div>
                      )}
                    </Card>
                  );
                })}

                {answeredQuizCount === domain.miniQuiz.length && (
                  <Card className="border-emerald-500/40 bg-emerald-500/10">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                          สรุปผล Mini-Quiz: ตอบถูก {correctQuizCount} จาก{' '}
                          {domain.miniQuiz.length} ข้อ (
                          {Math.round(
                            (correctQuizCount / domain.miniQuiz.length) * 100,
                          )}
                          %)
                        </p>
                        <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                          พร้อมแล้วลองไปฝึกคำสั่งจริงใน CLI Lab Arena หรือทำ Mock Exam เฉพาะหมวดนี้ได้เลย
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link to="/labs">
                          <Button size="sm" variant="primary">
                            ไปฝึก CLI Lab
                          </Button>
                        </Link>
                        <Link to="/exam">
                          <Button size="sm" variant="outline">
                            ทำ Mock Exam
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}
