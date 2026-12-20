import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

export interface CodeBlockProps {
  code: string;
  title?: string;
  language?: 'cisco-ios' | 'json' | 'yaml' | 'text';
  className?: string;
}

const LANGUAGE_LABELS: Record<NonNullable<CodeBlockProps['language']>, string> = {
  'cisco-ios': 'Cisco IOS',
  json: 'JSON',
  yaml: 'YAML',
  text: 'TEXT',
};

export function CodeBlock({
  code,
  title,
  language = 'cisco-ios',
  className = '',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={[
        'overflow-hidden rounded-xl border border-slate-800 bg-[#090e1a] text-slate-100 shadow-xs',
        className,
      ].join(' ')}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-900/90 px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span className="truncate font-mono text-xs font-medium text-slate-200">
            {title ?? LANGUAGE_LABELS[language]}
          </span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
            {LANGUAGE_LABELS[language]}
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label="คัดลอกโค้ด"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:border-cyan-500/50 hover:text-cyan-300"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-100 sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
