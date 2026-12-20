import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  GripVertical,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import type { DragDropPair } from '../../types';
import { Button } from '../ui';

export interface DragDropQuestionProps {
  questionId: string;
  pairs: readonly DragDropPair[];
  mapping: Readonly<Record<string, string>>;
  onChange: (nextMapping: Record<string, string>) => void;
  disabled?: boolean;
  showResult?: boolean;
}

/**
 * Deterministic shuffle seeded by questionId so right-side targets are not aligned 1-to-1
 * with left items while staying stable across re-renders.
 */
function deterministicShuffle(items: readonly string[], seedStr: string): string[] {
  const result = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = result.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

export function DragDropQuestion({
  questionId,
  pairs,
  mapping,
  onChange,
  disabled = false,
  showResult = false,
}: DragDropQuestionProps) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [draggedLeft, setDraggedLeft] = useState<string | null>(null);
  const [dragOverRight, setDragOverRight] = useState<string | null>(null);

  const rightOptions = useMemo(
    () =>
      deterministicShuffle(
        pairs.map((pair) => pair.right),
        `${questionId}-targets`,
      ),
    [pairs, questionId],
  );

  // Build reverse lookup right -> left for target slots
  const assignedByRight = useMemo(() => {
    const rev: Record<string, string> = {};
    for (const [left, right] of Object.entries(mapping)) {
      rev[right] = left;
    }
    return rev;
  }, [mapping]);

  const assignPair = (left: string, right: string) => {
    if (disabled) {
      return;
    }
    const next: Record<string, string> = { ...mapping };
    // Remove any existing left item mapped to this right target
    for (const [existingLeft, existingRight] of Object.entries(next)) {
      if (existingRight === right) {
        delete next[existingLeft];
      }
    }
    next[left] = right;
    onChange(next);
    setSelectedLeft(null);
  };

  const unassignLeft = (left: string) => {
    if (disabled) {
      return;
    }
    const next: Record<string, string> = { ...mapping };
    delete next[left];
    onChange(next);
  };

  const expectedByRight = useMemo(() => {
    const map: Record<string, string> = {};
    for (const pair of pairs) {
      map[pair.right] = pair.left;
    }
    return map;
  }, [pairs]);

  const placedCount = Object.keys(mapping).length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span>
          ลากรายการฝั่งซ้ายไปวางที่ฝั่งขวา หรือคลิกเลือกรายการฝั่งซ้ายแล้วคลิกช่องเป้าหมายฝั่งขวา (
          {placedCount}/{pairs.length} คู่)
        </span>
        {!disabled && placedCount > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              onChange({});
              setSelectedLeft(null);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>ล้างการจับคู่</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Source Bank */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Source Items (ลากหรือคลิกเพื่อเลือก)
          </p>
          <div className="space-y-2">
            {pairs.map((pair) => {
              const isMapped = Boolean(mapping[pair.left]);
              const isSelected = selectedLeft === pair.left;

              return (
                <button
                  key={pair.left}
                  type="button"
                  draggable={!disabled}
                  disabled={disabled}
                  onDragStart={() => {
                    setDraggedLeft(pair.left);
                    setSelectedLeft(pair.left);
                  }}
                  onDragEnd={() => {
                    setDraggedLeft(null);
                    setDragOverRight(null);
                  }}
                  onClick={() => {
                    if (disabled) {
                      return;
                    }
                    setSelectedLeft((prev) =>
                      prev === pair.left ? null : pair.left,
                    );
                  }}
                  className={[
                    'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-all',
                    isSelected
                      ? 'border-cyan-500 bg-cyan-500/15 text-cyan-900 ring-2 ring-cyan-500/30 dark:text-cyan-200'
                      : isMapped
                        ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-700 dark:text-slate-300'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-cyan-500/50 dark:border-slate-700 dark:bg-[#11192c] dark:text-slate-100',
                    disabled ? 'cursor-default opacity-80' : '',
                  ].join(' ')}
                >
                  <span className="flex items-center gap-2 font-mono text-xs sm:text-sm">
                    <GripVertical className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>{pair.left}</span>
                  </span>
                  {isMapped && (
                    <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      จับคู่แล้ว
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Target Drop Zones */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Target Slots (วางหรือคลิกเพื่อจับคู่)
          </p>
          <div className="space-y-2">
            {rightOptions.map((right) => {
              const assignedLeft = assignedByRight[right];
              const expectedLeft = expectedByRight[right];
              const isCorrectSlot =
                showResult && assignedLeft !== undefined && assignedLeft === expectedLeft;
              const isWrongSlot =
                showResult && assignedLeft !== expectedLeft;
              const isDropHighlight = dragOverRight === right;

              let borderClass =
                'border-slate-200 bg-white dark:border-slate-700 dark:bg-[#11192c]';
              if (isCorrectSlot) {
                borderClass =
                  'border-emerald-500/60 bg-emerald-500/10 dark:border-emerald-400/50';
              } else if (isWrongSlot) {
                borderClass =
                  'border-rose-500/60 bg-rose-500/10 dark:border-rose-400/50';
              } else if (isDropHighlight || selectedLeft) {
                borderClass =
                  'border-cyan-500/60 bg-cyan-500/5 hover:border-cyan-500 dark:border-cyan-400/50';
              }

              return (
                <div
                  key={right}
                  onDragOver={(event) => {
                    if (disabled) {
                      return;
                    }
                    event.preventDefault();
                    setDragOverRight(right);
                  }}
                  onDragLeave={() => setDragOverRight(null)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragOverRight(null);
                    if (draggedLeft) {
                      assignPair(draggedLeft, right);
                      setDraggedLeft(null);
                    }
                  }}
                  onClick={() => {
                    if (disabled) {
                      return;
                    }
                    if (selectedLeft) {
                      assignPair(selectedLeft, right);
                    }
                  }}
                  className={[
                    'rounded-lg border p-2.5 transition-all',
                    borderClass,
                    selectedLeft && !disabled ? 'cursor-pointer' : '',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-xs font-medium leading-relaxed text-slate-700 dark:text-slate-200 sm:text-sm">
                        {right}
                      </p>

                      {assignedLeft ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-medium text-cyan-800 dark:text-cyan-200">
                            <ArrowRight className="h-3 w-3" />
                            {assignedLeft}
                          </span>
                          {!disabled && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                unassignLeft(assignedLeft);
                              }}
                              aria-label={`Remove ${assignedLeft}`}
                              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs italic text-slate-400 dark:text-slate-500">
                          {selectedLeft
                            ? `คลิกเพื่อวาง "${selectedLeft}" ที่นี่`
                            : 'ยังไม่ได้จับคู่'}
                        </p>
                      )}

                      {isWrongSlot && expectedLeft && (
                        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          คำตอบที่ถูกต้อง:{' '}
                          <span className="font-mono">{expectedLeft}</span>
                        </p>
                      )}
                    </div>

                    {showResult && (
                      <div className="shrink-0 pt-0.5">
                        {isCorrectSlot ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-rose-500" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
