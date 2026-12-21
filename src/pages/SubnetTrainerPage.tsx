import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  HelpCircle,
  Table as TableIcon,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { Badge, Button, Card } from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import {
  checkSubnetAnswer,
  generateSubnetQuestion,
  getCidrReferenceTable,
  type SubnetCheckResult,
} from '../lib/subnetEngine';
import type { SubnetDrillQuestion, SubnetDrillType } from '../types';

type DrillModeOption = SubnetDrillType | 'mixed';

const DRILL_MODES: ReadonlyArray<{
  id: DrillModeOption;
  label: string;
  labelTh: string;
  placeholder: string;
}> = [
  {
    id: 'mixed',
    label: 'Mixed',
    labelTh: 'สุ่มรวมทุกแบบ',
    placeholder: 'พิมพ์คำตอบ เช่น 192.168.10.64 / 192.168.10.127 หรือ 0.0.0.63',
  },
  {
    id: 'network-broadcast',
    label: 'Network & Broadcast',
    labelTh: 'หา Network & Broadcast',
    placeholder: 'เช่น 192.168.10.64 / 192.168.10.127',
  },
  {
    id: 'usable-range',
    label: 'Usable Host Range',
    labelTh: 'ช่วง IP ใช้งานได้',
    placeholder: 'เช่น 192.168.10.65 - 192.168.10.126',
  },
  {
    id: 'host-count',
    label: 'Usable Host Count',
    labelTh: 'จำนวน Host สูงสุด',
    placeholder: 'เช่น 62 หรือ 254',
  },
  {
    id: 'wildcard-mask',
    label: 'Wildcard Mask',
    labelTh: 'หา Wildcard Mask',
    placeholder: 'เช่น 0.0.0.63',
  },
  {
    id: 'same-subnet',
    label: 'Same Subnet?',
    labelTh: 'อยู่ Subnet เดียวกันหรือไม่',
    placeholder: 'พิมพ์ Yes หรือ No',
  },
  {
    id: 'vlsm-prefix',
    label: 'VLSM Prefix',
    labelTh: 'เลือก Prefix สำหรับ VLSM',
    placeholder: 'เช่น /26',
  },
];

const MODE_LABELS: Record<SubnetDrillType, string> = {
  'network-broadcast': 'Network & Broadcast',
  'usable-range': 'Usable Host Range',
  'host-count': 'Usable Host Count',
  'wildcard-mask': 'Wildcard Mask',
  'same-subnet': 'Same Subnet?',
  'vlsm-prefix': 'VLSM Prefix',
};

export function SubnetTrainerPage() {
  const { progress, recordSubnetResult } = useProgress();

  const [selectedMode, setSelectedMode] = useState<DrillModeOption>('mixed');
  const [question, setQuestion] = useState<SubnetDrillQuestion>(() =>
    generateSubnetQuestion('mixed'),
  );
  const [userInput, setUserInput] = useState('');
  const [result, setResult] = useState<SubnetCheckResult | null>(null);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [showCidrTable, setShowCidrTable] = useState(false);

  const cidrRows = useMemo(() => getCidrReferenceTable(), []);

  const accuracy =
    progress.subnetStats.attempted > 0
      ? Math.round(
          (progress.subnetStats.correct / progress.subnetStats.attempted) * 100,
        )
      : 0;

  const activeModeConfig =
    DRILL_MODES.find((m) => m.id === question.type) ?? DRILL_MODES[0];

  const loadNextQuestion = (mode: DrillModeOption = selectedMode) => {
    setQuestion(generateSubnetQuestion(mode));
    setUserInput('');
    setResult(null);
    setShowWalkthrough(false);
  };

  const handleModeChange = (mode: DrillModeOption) => {
    setSelectedMode(mode);
    loadNextQuestion(mode);
  };

  const evaluateAnswer = (rawInput: string) => {
    if (result !== null || rawInput.trim().length === 0) {
      return;
    }
    const check = checkSubnetAnswer(question, rawInput);
    setResult(check);
    recordSubnetResult(check.isCorrect);
    if (!check.isCorrect) {
      setShowWalkthrough(true);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (result !== null) {
      loadNextQuestion();
      return;
    }
    evaluateAnswer(userInput);
  };

  return (
    <div className="space-y-6">
      {/* Header & Live Telemetry Stats Bar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="noc-grid-bg lg:col-span-6">
          <Badge variant="cyan">IPv4 / VLSM Speed Drill</Badge>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Subnetting & VLSM Trainer
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            ฝึกคำนวณ IPv4 Subnetting, Wildcard Mask และ VLSM แบบไม่จำกัดข้อ
            พร้อมเฉลย Binary Step-by-Step ภาษาไทยเพื่อให้ทำโจทย์ในห้องสอบได้ภายใน 30 วินาที
          </p>
        </Card>

        <div className="grid grid-cols-3 gap-3 lg:col-span-6">
          <Card className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>ความแม่นยำ</span>
              <Target className="h-4 w-4 text-cyan-500" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">
                {accuracy}%
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {progress.subnetStats.correct}/{progress.subnetStats.attempted} ข้อ
              </p>
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Streak ปัจจุบัน</span>
              <Flame className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-amber-600 dark:text-amber-400">
                {progress.subnetStats.currentStreak}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                ถูกต่อเนื่อง
              </p>
            </div>
          </Card>

          <Card className="flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>สถิติสูงสุด</span>
              <Trophy className="h-4 w-4 text-emerald-500" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {progress.subnetStats.bestStreak}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Best Streak
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Filterable Drill Mode Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="เลือกโหมดฝึก Subnetting">
        {DRILL_MODES.map((mode) => {
          const isActive = selectedMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => handleModeChange(mode.id)}
              className={[
                'cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-medium transition-all',
                isActive
                  ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 shadow-xs dark:border-cyan-400 dark:text-cyan-200'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-500/50 dark:border-slate-800 dark:bg-[#11192c] dark:text-slate-300',
              ].join(' ')}
            >
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Question Card */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="cyan">{MODE_LABELS[question.type]}</Badge>
            <Badge variant="slate" className="font-mono text-[11px]">
              ID: {question.id}
            </Badge>
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => loadNextQuestion()}
          >
            <span>ข้ามข้อนี้</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Highlighted IP / Parameters Box */}
        <div className="rounded-xl border border-cyan-500/30 bg-slate-950 p-5 text-slate-100">
          <p className="text-sm font-semibold text-white sm:text-base">
            {question.promptEn}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-cyan-200/90 sm:text-sm">
            {question.promptTh}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 font-mono text-base font-bold text-cyan-300 sm:text-lg">
              {question.ipCidr}
            </div>
            {question.secondIp && (
              <div className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-2 font-mono text-base font-bold text-sky-300 sm:text-lg">
                vs {question.secondIp}
              </div>
            )}
            {question.requiredHosts !== undefined && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 font-mono text-base font-bold text-emerald-300 sm:text-lg">
                ต้องการ {question.requiredHosts} Usable Hosts
              </div>
            )}
          </div>
        </div>

        {/* Answer Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {question.type === 'same-subnet' ? (
            <div className="flex flex-wrap items-center gap-3">
              {(['Yes', 'No'] as const).map((choice) => (
                <Button
                  key={choice}
                  type="button"
                  size="lg"
                  variant={
                    result && userInput.toLowerCase() === choice.toLowerCase()
                      ? result.isCorrect
                        ? 'primary'
                        : 'danger'
                      : 'outline'
                  }
                  disabled={result !== null}
                  onClick={() => {
                    setUserInput(choice);
                    evaluateAnswer(choice);
                  }}
                  className="min-w-[140px] font-mono"
                >
                  {choice === 'Yes'
                    ? 'Yes (อยู่ Subnet เดียวกัน)'
                    : 'No (คนละ Subnet)'}
                </Button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Calculator className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={userInput}
                  disabled={result !== null}
                  onChange={(event) => setUserInput(event.target.value)}
                  placeholder={activeModeConfig.placeholder}
                  aria-label="คำตอบ Subnetting"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none disabled:opacity-70 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {result === null ? (
                <Button
                  type="submit"
                  size="lg"
                  variant="primary"
                  disabled={userInput.trim().length === 0}
                >
                  <span>ตรวจคำตอบ</span>
                </Button>
              ) : (
                <Button type="submit" size="lg" variant="primary">
                  <span>ข้อถัดไป</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}

          {result !== null && question.type === 'same-subnet' && (
            <div>
              <Button
                type="button"
                size="md"
                variant="primary"
                onClick={() => loadNextQuestion()}
              >
                <span>ข้อถัดไป</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </form>

        {/* Instant Verification Result */}
        {result && (
          <div
            role="status"
            className={[
              'flex flex-col gap-2 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between',
              result.isCorrect
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-200',
            ].join(' ')}
          >
            <div className="flex items-start gap-2.5">
              {result.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
              )}
              <div className="space-y-0.5 text-sm">
                <p className="font-semibold">
                  {result.isCorrect
                    ? 'ถูกต้องแม่นยำ! (Correct)'
                    : 'ยังไม่ตรงกับเฉลย ลองดูวิธีคิดทีละขั้นด้านล่าง'}
                </p>
                <p className="font-mono text-xs">
                  คำตอบของคุณ: <strong>{result.normalizedUserAnswer || '—'}</strong> •
                  เฉลยที่ถูกต้อง: <strong>{result.expectedAnswer}</strong>
                </p>
              </div>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={() => loadNextQuestion()}
            >
              <span>Next Question</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {/* Expandable Step-by-Step Thai Binary Walkthrough */}
        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowWalkthrough((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
          >
            <HelpCircle className="h-4 w-4" />
            <span>
              {showWalkthrough
                ? 'ซ่อนวิธีคิดแบบ Binary Step-by-Step'
                : 'แสดงวิธีคิดทีละขั้น (Thai Binary Walkthrough)'}
            </span>
            {showWalkthrough ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showWalkthrough && (
            <ol className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-700 sm:text-sm dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
              {question.binaryStepsTh.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 font-mono text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-xs leading-6 sm:text-[13px]">
                    {step.replace(/^\d+\.\s*/, '')}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </Card>

      {/* Collapsible CIDR / Subnet Mask / Wildcard Reference Table */}
      <Card padding="md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TableIcon className="h-4 w-4 text-cyan-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              ตารางอ้างอิง CIDR / Subnet Mask / Wildcard Mask (/16 – /32)
            </h3>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowCidrTable((prev) => !prev)}
          >
            <span>{showCidrTable ? 'ซ่อนตาราง' : 'เปิดตาราง CIDR'}</span>
            {showCidrTable ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>

        {showCidrTable && (
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="min-w-full divide-y divide-slate-200 text-left font-mono text-xs dark:divide-slate-800">
              <thead className="bg-slate-100 dark:bg-slate-900">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold text-slate-700 dark:text-slate-200">
                    CIDR
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold text-slate-700 dark:text-slate-200">
                    Subnet Mask
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold text-slate-700 dark:text-slate-200">
                    Wildcard Mask
                  </th>
                  <th className="px-3.5 py-2.5 text-right font-semibold text-slate-700 dark:text-slate-200">
                    Total IPs
                  </th>
                  <th className="px-3.5 py-2.5 text-right font-semibold text-slate-700 dark:text-slate-200">
                    Usable Hosts
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-[#11192c]">
                {cidrRows.map((row) => (
                  <tr
                    key={row.prefix}
                    className="hover:bg-slate-50 dark:hover:bg-slate-900/60"
                  >
                    <td className="px-3.5 py-2 font-bold text-cyan-700 dark:text-cyan-300">
                      /{row.prefix}
                    </td>
                    <td className="px-3.5 py-2 text-slate-800 dark:text-slate-200">
                      {row.subnetMask}
                    </td>
                    <td className="px-3.5 py-2 text-amber-700 dark:text-amber-300">
                      {row.wildcardMask}
                    </td>
                    <td className="px-3.5 py-2 text-right text-slate-600 dark:text-slate-400">
                      {row.totalAddresses.toLocaleString()}
                    </td>
                    <td className="px-3.5 py-2 text-right font-semibold text-emerald-700 dark:text-emerald-300">
                      {row.usableHosts.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
