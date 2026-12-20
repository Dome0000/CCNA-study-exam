import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Compass,
  Download,
  Flame,
  Layers,
  Network,
  ShieldCheck,
  Target,
  Terminal,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ProgressBar,
} from '../components/ui';
import { ProgressBackupModal } from '../components/features/ProgressBackupModal';
import { useProgress } from '../context/ProgressContext';
import { STUDY_DOMAINS } from '../data/domains';
import { EXAM_QUESTIONS } from '../data/exams';
import { FLASHCARDS } from '../data/flashcards';
import { CCNA_LABS } from '../data/labs';
import { assetUrl } from '../lib/assets';
import { calculateReadinessScore, PASSING_SCALED_SCORE } from '../lib/examScoring';

function ReadinessGauge({ percent }: { percent: number }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  const strokeColor =
    percent >= 75
      ? '#10b981'
      : percent >= 45
        ? '#06b6d4'
        : '#f59e0b';

  const labelTh =
    percent >= 80
      ? 'พร้อมลงสนามสอบ'
      : percent >= 50
        ? 'กำลังก้าวหน้าดี'
        : percent > 0
          ? 'ช่วงปูพื้นฐาน'
          : 'เริ่มต้นเส้นทาง CCNA';

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-700/70 bg-slate-950/75 px-6 py-4 backdrop-blur-sm">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.2)"
            strokeWidth="10"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-3xl font-bold text-white">
            {percent}%
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-cyan-300">
            Readiness
          </span>
        </div>
      </div>
      <span className="mt-1 text-xs font-medium text-slate-200">{labelTh}</span>
    </div>
  );
}

export function DashboardPage() {
  const { progress } = useProgress();
  const [backupModalOpen, setBackupModalOpen] = useState(false);

  const readiness = useMemo(
    () =>
      calculateReadinessScore({
        progress,
        domains: STUDY_DOMAINS,
        labs: CCNA_LABS,
      }),
    [progress],
  );

  const totalSections = useMemo(
    () => STUDY_DOMAINS.reduce((sum, d) => sum + d.sections.length, 0),
    [],
  );

  const latestExam = progress.examHistory[0];

  return (
    <div className="space-y-6">
      {/* Hero Banner with Generated NOC Artwork & Exam Readiness Gauge */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 shadow-md dark:border-slate-800/90">
        <img
          src={assetUrl('images/hero-noc-banner.png')}
          alt="Enterprise NOC Topology Banner"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070d1b]/95 via-[#0b1428]/85 to-[#0b1428]/70" />

        <div className="relative z-10 flex flex-col gap-6 p-6 lg:flex-row lg:items-center lg:justify-between lg:p-7">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan">CCNA 200-301 v1.1</Badge>
              <Badge variant="emerald">
                <ShieldCheck className="h-3 w-3" />
                Official 6-Domain Blueprint
              </Badge>
              <Badge variant="slate" className="border-slate-700 bg-slate-900/80 text-slate-300">
                100% Static • Local-First
              </Badge>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              ศูนย์ควบคุมการเตรียมสอบ CCNA 200-301 v1.1
            </h2>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              วางแผนติวเข้มครบ 6 หมวดตามสัดส่วนข้อสอบจริงของ Cisco ฝึกพิมพ์คำสั่งใน
              Cisco IOS CLI Simulator คำนวณ IPv4/VLSM Subnetting ให้คล่องมือ
              และประเมินความพร้อมในสนาม Mock Exam สองภาษา
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link to="/study">
                <Button variant="primary">
                  <BookOpen className="h-4 w-4" />
                  <span>เริ่มเรียน 6 หมวด</span>
                </Button>
              </Link>
              <Link to="/exam">
                <Button
                  variant="secondary"
                  className="border border-slate-700 bg-slate-900/90 text-slate-100 hover:bg-slate-800"
                >
                  <ClipboardCheck className="h-4 w-4 text-cyan-400" />
                  <span>เข้าสนามสอบจำลอง</span>
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => setBackupModalOpen(true)}
                className="border-slate-600 bg-slate-900/70 text-slate-100 hover:border-cyan-400 hover:bg-slate-800/90"
              >
                <Download className="h-4 w-4" />
                <span>Backup / Restore JSON</span>
              </Button>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-3 sm:flex-row lg:flex-col">
            <ReadinessGauge percent={readiness.overallReadinessPercent} />
          </div>
        </div>
      </section>

      {/* Core Readiness KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              ความคืบหน้าบทเรียน (30%)
            </span>
            <BookOpen className="h-4 w-4 text-cyan-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {progress.completedSections.length}
            {totalSections > 0 ? ` / ${totalSections}` : ''}
          </p>
          <div className="mt-2.5">
            <ProgressBar value={readiness.studyPercent} size="sm" tone="cyan" showValue />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              CLI Labs ที่ผ่านแล้ว (25%)
            </span>
            <Terminal className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {progress.completedLabs.length} / {CCNA_LABS.length}
          </p>
          <div className="mt-2.5">
            <ProgressBar value={readiness.labPercent} size="sm" tone="emerald" showValue />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              ความแม่นยำ Subnetting (15%)
            </span>
            <Network className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {readiness.subnetAccuracyPercent}%
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            ฝึกไปแล้ว {progress.subnetStats.attempted} ข้อ • สถิติต่อเนื่องสูงสุด{' '}
            <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
              {progress.subnetStats.bestStreak}
            </span>
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Mock Exam ล่าสุด (30%)
            </span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {latestExam ? `${latestExam.scaledScore}/1000` : `${progress.studyStreakDays} วัน`}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {latestExam ? (
              <>
                {latestExam.passed ? 'ผ่านเกณฑ์' : `เกณฑ์ผ่าน ${PASSING_SCALED_SCORE}`} • สอบไปแล้ว{' '}
                {progress.examHistory.length} ครั้ง
              </>
            ) : (
              <>
                Study Streak ต่อเนื่อง • ข้อผิดรอทบทวน {progress.missedQuestionIds.length}
              </>
            )}
          </p>
        </Card>
      </section>

      {/* Recommended Next Focus + 6-Domain Mastery Breakdown */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recommended Weak-Domain Focus Card */}
        <Card className="flex flex-col justify-between border-amber-500/30 bg-gradient-to-br from-amber-500/5 via-white to-cyan-500/5 dark:from-amber-500/10 dark:via-[#11192c] dark:to-cyan-500/5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="amber">
                <Target className="h-3.5 w-3.5" />
                Recommended Next Focus
              </Badge>
              <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                Weight {readiness.recommendedDomain.weightPercent}%
              </span>
            </div>

            <div>
              <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Domain {readiness.recommendedDomain.domainId}
              </p>
              <h3 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                {readiness.recommendedDomain.titleEn}
              </h3>
              <p className="text-sm font-medium text-cyan-700 dark:text-cyan-300">
                {readiness.recommendedDomain.titleTh}
              </p>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              หมวดนี้มีระดับความชำนาญปัจจุบันอยู่ที่{' '}
              <strong className="font-mono">
                {readiness.recommendedDomain.masteryPercent}%
              </strong>{' '}
              และมีน้ำหนักข้อสอบสูงถึง{' '}
              <strong className="font-mono">
                {readiness.recommendedDomain.weightPercent}%
              </strong>{' '}
              การเก็บคะแนนหมวดนี้เพิ่มจะช่วยดันคะแนนรวมได้เร็วที่สุด
            </p>

            <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/60">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">บทเรียนที่จบแล้ว</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {readiness.recommendedDomain.sectionsCompleted}/
                  {readiness.recommendedDomain.sectionsTotal}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">CLI Labs ที่ผ่าน</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {readiness.recommendedDomain.labsCompleted}/
                  {readiness.recommendedDomain.labsTotal}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">ความแม่นยำ Mock Exam</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {readiness.recommendedDomain.examAccuracyPercent !== null
                    ? `${readiness.recommendedDomain.examAccuracyPercent}%`
                    : 'ยังไม่เคยสอบ'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link to={`/study/${readiness.recommendedDomain.slug}`} className="flex-1">
              <Button variant="primary" className="w-full">
                <Compass className="h-4 w-4" />
                <span>ลุยหมวดนี้เลย</span>
              </Button>
            </Link>
          </div>
        </Card>

        {/* 6-Domain Mastery Bar Breakdown */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>ความชำนาญแยกตาม 6 หมวด (Official CCNA Weights)</CardTitle>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                น้ำหนักรวม 100% (20 / 20 / 25 / 10 / 15 / 10) — คลิกแต่ละหมวดเพื่อเปิดบทเรียน
              </p>
            </div>
            <Link
              to="/study"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
            >
              <span>ดูหลักสูตรทั้งหมด</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>

          <CardContent className="space-y-3.5">
            {readiness.domainMastery.map((item) => {
              const tone =
                item.masteryPercent >= 75
                  ? 'emerald'
                  : item.masteryPercent >= 40
                    ? 'cyan'
                    : item.masteryPercent > 0
                      ? 'amber'
                      : 'cyan';

              return (
                <Link
                  key={item.domainId}
                  to={`/study/${item.slug}`}
                  className="block rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition-colors hover:border-cyan-500/50 hover:bg-white dark:border-slate-800/80 dark:bg-slate-900/40 dark:hover:border-cyan-400/50 dark:hover:bg-slate-900/80"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Badge variant="cyan" className="shrink-0 font-mono text-[11px]">
                        D{item.domainId} • {item.weightPercent}%
                      </Badge>
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.titleEn}
                      </span>
                      <span className="hidden truncate text-xs text-slate-500 sm:inline dark:text-slate-400">
                        ({item.titleTh})
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                      {item.masteryPercent}%
                    </span>
                  </div>
                  <ProgressBar value={item.masteryPercent} size="sm" tone={tone} />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </section>

      {/* Quick Module Launchers (5 Modules) */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          ทางลัดเครื่องมือฝึกสอบ (Quick Launch Modules)
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <Link to="/study" className="block">
            <Card interactive className="h-full">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-cyan-500/15 p-2 text-cyan-600 dark:text-cyan-300">
                  <BookOpen className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  คลังบทเรียน 6 หมวด
                </h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                สรุปเนื้อหาไทย + แผนภาพ Interactive SVG และ Cheat Sheet
              </p>
            </Card>
          </Link>

          <Link to="/labs" className="block">
            <Card interactive className="h-full">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-300">
                  <Terminal className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  CLI Lab Arena
                </h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                ฝึกตั้งค่า VLAN, OSPF, NAT, ACL บน Cisco IOS จำลอง ({CCNA_LABS.length} Labs)
              </p>
            </Card>
          </Link>

          <Link to="/subnetting" className="block">
            <Card interactive className="h-full">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-sky-500/15 p-2 text-sky-600 dark:text-sky-300">
                  <Network className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  ฝึกคำนวณ Subnetting
                </h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                โจทย์ IPv4 / VLSM / Wildcard Mask ไม่จำกัด พร้อมเฉลยทีละขั้น
              </p>
            </Card>
          </Link>

          <Link to="/exam" className="block">
            <Card interactive className="h-full">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-indigo-500/15 p-2 text-indigo-600 dark:text-indigo-300">
                  <ClipboardCheck className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Mock Exam 200-301
                </h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                สนามสอบจำลองจับเวลา & Tutor Mode ({EXAM_QUESTIONS.length} ข้อ)
              </p>
            </Card>
          </Link>

          <Link to="/flashcards" className="block">
            <Card interactive className="h-full">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-amber-500/15 p-2 text-amber-600 dark:text-amber-300">
                  <Layers className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Flashcards & ข้อผิด
                </h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                ท่องจำ Port, AD, Syslog ({FLASHCARDS.length} การ์ด) + Deck ข้อผิด
              </p>
            </Card>
          </Link>
        </div>
      </section>

      <ProgressBackupModal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
      />
    </div>
  );
}
