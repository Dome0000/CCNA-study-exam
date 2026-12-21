import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Lightbulb,
  RotateCcw,
  Terminal,
  Trophy,
} from 'lucide-react';
import {
  IosTerminal,
  type TerminalLine,
} from '../components/features/IosTerminal';
import { LabTopologySvg } from '../components/features/LabTopologySvg';
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  ProgressBar,
} from '../components/ui';
import { useProgress } from '../context/ProgressContext';
import { CCNA_LABS } from '../data/labs';
import {
  createDeviceState,
  createLabSession,
  evaluateLabTasks,
  type IosDeviceState,
} from '../lib/iosSimulator';
import type { LabScenario } from '../types';

const DIFFICULTY_META: Record<
  LabScenario['difficulty'],
  { label: string; variant: 'emerald' | 'cyan' | 'amber' }
> = {
  foundation: { label: 'Foundation', variant: 'emerald' },
  'exam-ready': { label: 'Exam-Ready', variant: 'cyan' },
  hard: { label: 'Hard', variant: 'amber' },
};

function createWelcomeLines(hostname: string, role: string): TerminalLine[] {
  return [
    {
      id: `boot-${hostname}-1`,
      kind: 'system',
      text: `Cisco IOS Software (${role.toUpperCase()}), CCNA 200-301 v1.1 Lab Simulator`,
    },
    {
      id: `boot-${hostname}-2`,
      kind: 'system',
      text: `Connected to ${hostname} console. พิมพ์ ? เพื่อดูคำสั่ง หรือกด Tab เพื่อเติมคำอัตโนมัติ`,
    },
  ];
}

function createInitialLogs(lab: LabScenario): Record<string, TerminalLine[]> {
  const logs: Record<string, TerminalLine[]> = {};
  for (const device of lab.devices) {
    logs[device.id] = createWelcomeLines(device.hostname, device.role);
  }
  return logs;
}

function getDefaultDeviceId(lab?: LabScenario): string {
  if (!lab || lab.devices.length === 0) {
    return '';
  }
  const taskDeviceId = lab.tasks[0]?.deviceId;
  if (taskDeviceId && lab.devices.some((d) => d.id === taskDeviceId)) {
    return taskDeviceId;
  }
  const firstInfraDevice = lab.devices.find((d) => d.role !== 'pc');
  return firstInfraDevice?.id ?? lab.devices[0]?.id ?? '';
}

export function LabArenaPage() {
  const { progress, markLabCompleted } = useProgress();

  const [selectedLabId, setSelectedLabId] = useState<string>(
    CCNA_LABS[0]?.id ?? '',
  );

  const activeLab = useMemo(
    () => CCNA_LABS.find((lab) => lab.id === selectedLabId) ?? CCNA_LABS[0],
    [selectedLabId],
  );

  const [deviceStates, setDeviceStates] = useState<
    Record<string, IosDeviceState>
  >(() => (activeLab ? createLabSession(activeLab) : {}));

  const [activeDeviceId, setActiveDeviceId] = useState<string>(() =>
    getDefaultDeviceId(activeLab),
  );

  const [terminalLogs, setTerminalLogs] = useState<
    Record<string, TerminalLine[]>
  >(() => (activeLab ? createInitialLogs(activeLab) : {}));

  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Re-initialize simulator state when selecting a different lab
  const handleSelectLab = useCallback((lab: LabScenario) => {
    setSelectedLabId(lab.id);
    setDeviceStates(createLabSession(lab));
    setActiveDeviceId(getDefaultDeviceId(lab));
    setTerminalLogs(createInitialLogs(lab));
    setShowHints(false);
    setShowSolution(false);
  }, []);

  const taskStatuses = useMemo(() => {
    if (!activeLab) {
      return [];
    }
    return evaluateLabTasks(activeLab, deviceStates);
  }, [activeLab, deviceStates]);

  const statusByTaskId = useMemo(() => {
    const map = new Map<string, { passed: boolean; detailTh?: string }>();
    for (const st of taskStatuses) {
      map.set(st.taskId, { passed: st.passed, detailTh: st.detailTh });
    }
    return map;
  }, [taskStatuses]);

  const passedCount = taskStatuses.filter((t) => t.passed).length;
  const totalTasks = activeLab?.tasks.length ?? 0;
  const allTasksPassed = totalTasks > 0 && passedCount === totalTasks;

  // Auto-mark lab completed when all tasks pass
  useEffect(() => {
    if (activeLab && allTasksPassed) {
      markLabCompleted(activeLab.id);
    }
  }, [activeLab, allTasksPassed, markLabCompleted]);

  const completedLabsSet = useMemo(
    () => new Set(progress.completedLabs),
    [progress.completedLabs],
  );

  const dirtyDeviceIds = useMemo(() => {
    const dirty = new Set<string>();
    for (const [id, state] of Object.entries(deviceStates)) {
      if (state.configDirty) {
        dirty.add(id);
      }
    }
    return dirty;
  }, [deviceStates]);

  if (!activeLab || CCNA_LABS.length === 0) {
    return (
      <Card padding="lg" className="mx-auto max-w-2xl text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-500">
          <Terminal className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          CLI Lab Arena — Cisco IOS Simulator
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          ยังไม่มีข้อมูลแล็บในชุดข้อมูลปัจจุบัน เมื่อเพิ่มสถานการณ์แล็บใน{' '}
          <code className="font-mono text-cyan-600 dark:text-cyan-400">
            CCNA_LABS
          </code>{' '}
          หน้าจอ Topology และ Cisco IOS Terminal จะพร้อมใช้งานทันที
        </p>
      </Card>
    );
  }

  const currentDeviceNode =
    activeLab.devices.find((d) => d.id === activeDeviceId) ??
    activeLab.devices[0];
  const currentDeviceState = currentDeviceNode
    ? deviceStates[currentDeviceNode.id]
    : undefined;

  const handleResetDevice = () => {
    if (!currentDeviceNode) {
      return;
    }
    const fresh = createDeviceState(currentDeviceNode);
    setDeviceStates((prev) => ({
      ...prev,
      [currentDeviceNode.id]: fresh,
    }));
    setTerminalLogs((prev) => ({
      ...prev,
      [currentDeviceNode.id]: [
        ...createWelcomeLines(currentDeviceNode.hostname, currentDeviceNode.role),
        {
          id: `reset-${Date.now()}`,
          kind: 'system',
          text: `% Device ${currentDeviceNode.hostname} reloaded to initial lab configuration.`,
        },
      ],
    }));
  };

  const handleResetEntireLab = () => {
    setDeviceStates(createLabSession(activeLab));
    setTerminalLogs(createInitialLogs(activeLab));
  };

  return (
    <div className="space-y-5">
      {/* Lab Selector Header & Pills */}
      <Card padding="md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan">Pearson VUE-Style CLI Lab Arena</Badge>
              <Badge variant="emerald" className="font-mono">
                ผ่านแล้ว {progress.completedLabs.length} / {CCNA_LABS.length} Labs
              </Badge>
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-slate-100">
              ฝึกตั้งค่า Cisco IOS บน Topology จำลอง
            </h2>
          </div>

          <Button size="sm" variant="outline" onClick={handleResetEntireLab}>
            <RotateCcw className="h-3.5 w-3.5" />
            <span>รีเซ็ตแล็บนี้ทั้งหมด</span>
          </Button>
        </div>

        {/* Scrollable Lab Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {CCNA_LABS.map((lab) => {
            const isSelected = lab.id === activeLab.id;
            const isDone = completedLabsSet.has(lab.id);

            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => handleSelectLab(lab)}
                className={[
                  'inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all',
                  isSelected
                    ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 shadow-xs dark:border-cyan-400 dark:text-cyan-200'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-500/50 hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-900',
                ].join(' ')}
              >
                {isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-200 font-mono text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {lab.number}
                  </span>
                )}
                <span className="max-w-[200px] truncate">{lab.titleEn}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Active Lab Scenario Header */}
      <Card padding="md" className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan" className="font-mono">
                Lab #{activeLab.number} • Domain {activeLab.domainId}
              </Badge>
              <Badge variant={DIFFICULTY_META[activeLab.difficulty].variant}>
                {DIFFICULTY_META[activeLab.difficulty].label}
              </Badge>
              <Badge variant="slate">
                <Clock className="h-3 w-3" />~{activeLab.estimatedMinutes} นาที
              </Badge>
              {allTasksPassed && (
                <Badge variant="emerald">
                  <Trophy className="h-3 w-3" />
                  Lab Passed!
                </Badge>
              )}
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {activeLab.titleEn}
            </h3>
            <p className="text-xs font-medium text-cyan-700 dark:text-cyan-300">
              {activeLab.titleTh}
            </p>
          </div>

          <div className="w-full max-w-[220px]">
            <ProgressBar
              value={passedCount}
              max={Math.max(1, totalTasks)}
              size="sm"
              tone={allTasksPassed ? 'emerald' : 'cyan'}
              label={`ความคืบหน้าภารกิจ (${passedCount}/${totalTasks})`}
              showValue
            />
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {activeLab.scenarioTh}
        </p>
      </Card>

      {/* Split-Pane Workspace: Left = Topology + Checklist + Hints | Right = IOS Terminal */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left Pane */}
        <div className="space-y-5 xl:col-span-5">
          {/* Interactive Topology */}
          <LabTopologySvg
            devices={activeLab.devices}
            links={activeLab.links}
            activeDeviceId={currentDeviceNode?.id ?? ''}
            onSelectDevice={(deviceId) => setActiveDeviceId(deviceId)}
            dirtyDeviceIds={dirtyDeviceIds}
          />

          {/* Live Task Checklist */}
          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                รายการภารกิจ (Live Auto-Grading Tasks)
              </h4>
              <span className="font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                {passedCount}/{totalTasks}
              </span>
            </div>

            <div className="space-y-2.5">
              {activeLab.tasks.map((task, idx) => {
                const status = statusByTaskId.get(task.id);
                const passed = status?.passed ?? false;
                const targetDevice = activeLab.devices.find(
                  (d) => d.id === task.deviceId,
                );

                return (
                  <div
                    key={task.id}
                    className={[
                      'rounded-xl border p-3 transition-colors',
                      passed
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50',
                    ].join(' ')}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 shrink-0">
                        {passed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-400" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-slate-500 dark:text-slate-400">
                            Task {idx + 1}
                          </span>
                          {targetDevice && (
                            <button
                              type="button"
                              onClick={() => setActiveDeviceId(targetDevice.id)}
                              className="cursor-pointer rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-700 hover:bg-cyan-500/25 dark:text-cyan-300"
                            >
                              {targetDevice.hostname}
                            </button>
                          )}
                        </div>
                        <p className="text-xs font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                          {task.instructionTh}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {task.instructionEn}
                        </p>
                        {status?.detailTh && (
                          <p
                            className={[
                              'text-[11px] font-medium',
                              passed
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-amber-700 dark:text-amber-300',
                            ].join(' ')}
                          >
                            {status.detailTh}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Collapsible Hints & Reference Solution */}
          <Card padding="md" className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowHints((prev) => !prev)}
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                <span>{showHints ? 'ซ่อนคำใบ้ (Hints)' : 'ดูคำใบ้ทีละข้อ (Hints)'}</span>
                {showHints ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowSolution((prev) => !prev)}
              >
                <Terminal className="h-3.5 w-3.5 text-cyan-500" />
                <span>
                  {showSolution
                    ? 'ซ่อนเฉลยคำสั่งทั้งหมด'
                    : 'ดู Reference Solution'}
                </span>
                {showSolution ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>

            {showHints && (
              <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                  คำใบ้คำสั่งสำคัญ (Command Hints)
                </p>
                {activeLab.tasks.map((task, idx) => (
                  <div key={task.id} className="text-xs leading-relaxed">
                    <span className="font-semibold text-amber-800 dark:text-amber-300">
                      Task {idx + 1}:
                    </span>{' '}
                    <code className="rounded bg-slate-900/90 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                      {task.hintCommand}
                    </code>
                  </div>
                ))}
              </div>
            )}

            {showSolution && (
              <div className="space-y-3">
                {Object.entries(activeLab.referenceSolution).map(
                  ([deviceId, commands]) => {
                    const dev = activeLab.devices.find((d) => d.id === deviceId);
                    return (
                      <CodeBlock
                        key={deviceId}
                        title={`${dev?.hostname ?? deviceId} — Reference CLI Solution`}
                        language="cisco-ios"
                        code={commands.join('\n')}
                      />
                    );
                  },
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Right Pane: Device Console Tabs + Cisco IOS Terminal */}
        <div className="flex flex-col space-y-3 xl:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            {activeLab.devices.map((device) => {
              const isActive = device.id === currentDeviceNode?.id;
              const isDirty = dirtyDeviceIds.has(device.id);
              return (
                <button
                  key={device.id}
                  type="button"
                  onClick={() => setActiveDeviceId(device.id)}
                  className={[
                    'inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-all',
                    isActive
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-800 dark:border-cyan-400 dark:text-cyan-200'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300',
                  ].join(' ')}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>{device.hostname}</span>
                  <span className="text-[10px] uppercase opacity-70">
                    {device.role}
                  </span>
                  {isDirty && (
                    <span
                      className="h-2 w-2 rounded-full bg-amber-400"
                      title="Unsaved changes"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex-1">
            {currentDeviceNode && currentDeviceState && (
              <IosTerminal
                deviceState={currentDeviceState}
                lines={terminalLogs[currentDeviceNode.id] ?? []}
                onStateChange={(nextState) =>
                  setDeviceStates((prev) => ({
                    ...prev,
                    [currentDeviceNode.id]: nextState,
                  }))
                }
                onAppendLines={(newLines) =>
                  setTerminalLogs((prev) => ({
                    ...prev,
                    [currentDeviceNode.id]: [
                      ...(prev[currentDeviceNode.id] ?? []),
                      ...newLines,
                    ],
                  }))
                }
                onClearScreen={() =>
                  setTerminalLogs((prev) => ({
                    ...prev,
                    [currentDeviceNode.id]: [],
                  }))
                }
                onResetDevice={handleResetDevice}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
