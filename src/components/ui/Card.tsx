import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_CLASSES: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export function Card({
  children,
  interactive = false,
  padding = 'md',
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'rounded-xl border border-slate-200/90 bg-white shadow-xs dark:border-slate-800/90 dark:bg-[#11192c]',
        interactive
          ? 'transition-all duration-150 hover:border-cyan-500/60 hover:shadow-md hover:shadow-cyan-950/10 dark:hover:border-cyan-400/50'
          : '',
        PADDING_CLASSES[padding],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={['mb-4 flex flex-col gap-1', className].join(' ')}>
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={[
        'text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100',
        className,
      ].join(' ')}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={[
        'text-sm leading-relaxed text-slate-600 dark:text-slate-400',
        className,
      ].join(' ')}
    >
      {children}
    </p>
  );
}

export function CardContent({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function CardFooter({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={[
        'mt-4 flex items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800/80',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}
