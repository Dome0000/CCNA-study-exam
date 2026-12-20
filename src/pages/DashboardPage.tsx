import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Download,
  Flame,
  Layers,
  Network,
  RotateCcw,
  Terminal,
  Upload,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Modal,
  ProgressBar,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { STUDY_DOMAINS } from '../data/domains';
import { EXAM_QUESTIONS } from '../data/exams';
import { FLASHCARDS } from '../data/flashcards';
import { CCNA_LABS } from '../data/labs';

export function DashboardPage() {
  const { progress, exportProgress, importProgress, resetProgress } =
    useProgress();

  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{
    tone: 'emerald' | 'rose';
    message: string;
  } | null>(null);

  const subnetAccuracy =
    progress.subnetStats.attempted > 0
      ? Math.round(
          (progress.subnetStats.correct / progress.subnetStats.attempted) * 100,
        )
      : 0;

  const latestExam = progress.examHistory[0];

  const handleDownloadBackup = () => {
    const json = exportProgress();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `ccna-mastery-backup-${progress.lastActiveDate}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = () => {
    const result = importProgress(importText);
    if (result.ok) {
      setImportStatus({
        tone: 'emerald',
        message: 'นำเข้าข้อมูลความคืบหน้าเรียบร้อยแล้ว',
      });
      setImportText('');
    } else {
      setImportStatus({
        tone: 'rose',
        message: result.error,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Telemetry Banner */}
      <section className="noc-grid-bg relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-slate-800/90 dark:bg-[#11192c]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan">CCNA 200-301 v1.1</Badge>
              <Badge variant="emerald">Phase 1 Foundation Ready</Badge>
              <Badge variant="slate">100% Static • Local-First</Badge>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              ศูนย์ควบคุมการเตรียมสอบ CCNA 200-301 v1.1
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
              เรียนรู้เนื้อหาครบทั้ง 6 หมวดตามสัดส่วนข้อสอบจริงของ Cisco
              ฝึกคำสั่ง Cisco IOS ใน CLI Lab Arena คำนวณ IPv4/VLSM Subnetting
              และทดสอบความพร้อมในสนาม Mock Exam สองภาษา
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/study">
              <Button variant="primary">
                <BookOpen className="h-4 w-4" />
                <span>เริ่มเรียน 6 หมวด</span>
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                setImportStatus(null);
                setBackupModalOpen(true);
              }}
            >
              <Download className="h-4 w-4" />
              <span>Backup / Restore JSON</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Core Readiness KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              บทเรียนที่เรียนจบ
            </span>
            <BookOpen className="h-4 w-4 text-cyan-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {progress.completedSections.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            ครอบคลุม 6 Domains ตาม Blueprint ล่าสุด
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              CLI Labs ที่ผ่านแล้ว
            </span>
            <Terminal className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {progress.completedLabs.length} / {CCNA_LABS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            จำลอง Cisco IOS CLI & Verification
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              ความแม่นยำ Subnetting
            </span>
            <Network className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {subnetAccuracy}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            สถิติต่อเนื่องสูงสุด {progress.subnetStats.bestStreak} ข้อ
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Mock Exam & Study Streak
            </span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
            {latestExam ? `${latestExam.scaledScore}/1000` : `${progress.studyStreakDays} วัน`}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            สอบไปแล้ว {progress.examHistory.length} ครั้ง • ข้อผิดรอทบทวน{' '}
            {progress.missedQuestionIds.length}
          </p>
        </Card>
      </section>

      {/* Official CCNA 200-301 v1.1 Domain Blueprint */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              สัดส่วนเนื้อหาข้อสอบ CCNA 200-301 v1.1 (Official Blueprint)
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              น้ำหนักคะแนนทั้ง 6 หมวดรวม 100% — คลิกเพื่อเข้าดูรายละเอียดแต่ละหมวด
            </p>
          </div>
          <Link
            to="/study"
            className="inline-flex items-center gap-1 text-sm font-medium text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
          >
            <span>ดู Study Hub ทั้งหมด</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {STUDY_DOMAINS.map((domain) => (
            <Link key={domain.id} to={`/study/${domain.slug}`} className="block">
              <Card interactive className="h-full">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="cyan">Domain {domain.id}</Badge>
                    <span className="font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                      Weight {domain.weightPercent}%
                    </span>
                  </div>
                  <CardTitle className="mt-1">{domain.titleEn}</CardTitle>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {domain.titleTh}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <CardDescription className="line-clamp-3">
                    {domain.descriptionTh}
                  </CardDescription>
                  <ProgressBar
                    value={domain.weightPercent}
                    max={25}
                    size="sm"
                    tone={domain.weightPercent >= 20 ? 'cyan' : 'emerald'}
                    label={`สัดส่วนข้อสอบ ${domain.weightPercent}%`}
                  />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Module Launchers */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card interactive>
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-emerald-500/15 p-2.5 text-emerald-600 dark:text-emerald-300">
              <Terminal className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                CLI Lab Arena
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                ฝึกตั้งค่า VLAN, Trunk, OSPF, NAT และ ACL บน Cisco IOS จำลอง ({CCNA_LABS.length} Labs)
              </p>
              <Link
                to="/labs"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
              >
                เปิด CLI Lab Arena <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Card>

        <Card interactive>
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-cyan-500/15 p-2.5 text-cyan-600 dark:text-cyan-300">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                Mock Exam 200-301
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                ข้อสอบจำลองภาษาอังกฤษพร้อมคำแปลและคำอธิบายไทยครบทุกตัวเลือก ({EXAM_QUESTIONS.length} ข้อ)
              </p>
              <Link
                to="/exam"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
              >
                เข้าสนามสอบจำลอง <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Card>

        <Card interactive>
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-amber-500/15 p-2.5 text-amber-600 dark:text-amber-300">
              <Layers className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                Flashcards & ทบทวนข้อผิด
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                ท่องจำ Port Numbers, AD, Syslog และคำสั่งสำคัญ ({FLASHCARDS.length} การ์ด)
              </p>
              <Link
                to="/flashcards"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
              >
                เปิด Flashcards <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Card>
      </section>

      {/* JSON Export / Import Backup Modal */}
      <Modal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        title="สำรองและกู้คืนข้อมูลการเรียน (JSON Backup)"
        description="ข้อมูลความคืบหน้าทั้งหมดถูกเก็บไว้ในเบราว์เซอร์ของคุณ คุณสามารถส่งออกเป็นไฟล์ JSON เพื่อสำรองหรือย้ายเครื่องได้ทุกเมื่อ"
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                resetProgress();
                setImportStatus({
                  tone: 'emerald',
                  message: 'รีเซ็ตความคืบหน้ากลับสู่ค่าเริ่มต้นแล้ว',
                });
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>รีเซ็ตทั้งหมด</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setBackupModalOpen(false)}
            >
              ปิด
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                ส่งออกข้อมูลความคืบหน้า (Export JSON)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ดาวน์โหลดไฟล์สำรอง schema v{progress.version}
              </p>
            </div>
            <Button size="sm" variant="primary" onClick={handleDownloadBackup}>
              <Download className="h-3.5 w-3.5" />
              <span>ดาวน์โหลด</span>
            </Button>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="progress-json-import"
              className="block text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              นำเข้าข้อมูลจาก JSON (Import Backup)
            </label>
            <textarea
              id="progress-json-import"
              rows={5}
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
              placeholder='วางเนื้อหา JSON ที่ส่งออกจาก CCNA Mastery Hub ที่นี่...'
              className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={handleImportSubmit}
              disabled={importText.trim().length === 0}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>ตรวจสอบและนำเข้า JSON</span>
            </Button>
          </div>

          {importStatus && (
            <div
              className={[
                'rounded-lg border px-3 py-2 text-xs font-medium',
                importStatus.tone === 'emerald'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
              ].join(' ')}
            >
              {importStatus.message}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
