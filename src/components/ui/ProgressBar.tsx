export type ProgressTone = 'cyan' | 'emerald' | 'amber' | 'rose';

export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  tone?: ProgressTone;
  size?: 'sm' | 'md';
  className?: string;
}

const TONE_CLASSES: Record<ProgressTone, string> = {
  cyan: 'bg-cyan-500 dark:bg-cyan-400',
  emerald: 'bg-emerald-500 dark:bg-emerald-400',
  amber: 'bg-amber-500 dark:bg-amber-400',
  rose: 'bg-rose-500 dark:bg-rose-400',
};

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  tone = 'cyan',
  size = 'md',
  className = '',
}: ProgressBarProps) {
  const safeMax = max <= 0 ? 100 : max;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div className={['w-full', className].join(' ')}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          {label ? (
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue && (
            <span className="font-mono text-slate-600 dark:text-slate-400">
              {percent}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className={[
          'w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800',
          size === 'sm' ? 'h-1.5' : 'h-2.5',
        ].join(' ')}
      >
        <div
          className={[
            'h-full rounded-full transition-all duration-300 ease-out',
            TONE_CLASSES[tone],
          ].join(' ')}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
