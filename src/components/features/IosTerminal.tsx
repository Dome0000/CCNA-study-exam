import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Terminal as TerminalIcon,
  Trash2,
} from 'lucide-react';
import {
  autocompleteIosCommand,
  executeIosCommand,
  getIosHelp,
  getIosPrompt,
  type IosDeviceState,
} from '../../lib/iosSimulator';
import { Badge } from '../ui';

export interface TerminalLine {
  id: string;
  kind: 'command' | 'output' | 'error' | 'help' | 'system';
  text: string;
}

export interface IosTerminalProps {
  deviceState: IosDeviceState;
  lines: readonly TerminalLine[];
  onStateChange: (nextState: IosDeviceState) => void;
  onAppendLines: (newLines: TerminalLine[]) => void;
  onClearScreen: () => void;
  onResetDevice: () => void;
}

export function IosTerminal({
  deviceState,
  lines,
  onStateChange,
  onAppendLines,
  onClearScreen,
  onResetDevice,
}: IosTerminalProps) {
  const [inputValue, setInputValue] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const prompt = getIosPrompt(deviceState);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, suggestions]);

  // Clear local input suggestions when switching active device
  useEffect(() => {
    setSuggestions([]);
    setHistoryIndex(-1);
  }, [deviceState.deviceId]);

  const makeLineId = () =>
    `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const handleSubmitCommand = () => {
    const raw = inputValue;
    const trimmed = raw.trim();
    setSuggestions([]);

    if (trimmed === 'clear' || trimmed === 'cls') {
      onClearScreen();
      setInputValue('');
      setHistoryIndex(-1);
      return;
    }

    const result = executeIosCommand(deviceState, raw);
    const appended: TerminalLine[] = [
      {
        id: makeLineId(),
        kind: 'command',
        text: `${prompt} ${raw}`,
      },
    ];

    for (const outLine of result.output) {
      appended.push({
        id: makeLineId(),
        kind: result.isError ? 'error' : 'output',
        text: outLine,
      });
    }

    onAppendLines(appended);
    onStateChange(result.state);

    if (trimmed.length > 0) {
      setCommandHistory((prev) => [trimmed, ...prev.slice(0, 49)]);
    }
    setInputValue('');
    setHistoryIndex(-1);
  };

  const handleShowHelp = (partial: string) => {
    const helpLines = getIosHelp(deviceState, partial);
    const appended: TerminalLine[] = [
      {
        id: makeLineId(),
        kind: 'command',
        text: `${prompt} ${partial}?`,
      },
      ...helpLines.map((text) => ({
        id: makeLineId(),
        kind: 'help' as const,
        text,
      })),
    ];
    onAppendLines(appended);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSubmitCommand();
      return;
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      const auto = autocompleteIosCommand(deviceState, inputValue);
      setInputValue(auto.completed);
      setSuggestions(auto.suggestions);
      return;
    }

    if (event.key === '?') {
      event.preventDefault();
      setSuggestions([]);
      handleShowHelp(inputValue);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (commandHistory.length === 0) {
        return;
      }
      const nextIdx = Math.min(historyIndex + 1, commandHistory.length - 1);
      setHistoryIndex(nextIdx);
      setInputValue(commandHistory[nextIdx]);
      setSuggestions([]);
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setInputValue('');
      } else {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInputValue(commandHistory[nextIdx]);
      }
      setSuggestions([]);
    }
  };

  return (
    <div className="flex h-full min-h-[430px] flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#070d19] text-slate-100 shadow-lg">
      {/* Terminal Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#0f172a] px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs text-slate-200">
            <TerminalIcon className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-semibold">{deviceState.hostname}</span>
            <span className="text-slate-500">({deviceState.mode})</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {deviceState.configDirty ? (
            <Badge variant="amber" className="font-mono text-[11px]">
              <AlertCircle className="h-3 w-3" />
              Unsaved changes
            </Badge>
          ) : deviceState.startupSaved ? (
            <Badge variant="emerald" className="font-mono text-[11px]">
              <CheckCircle2 className="h-3 w-3" />
              Saved (wr)
            </Badge>
          ) : (
            <Badge variant="slate" className="font-mono text-[11px]">
              Clean startup
            </Badge>
          )}

          <button
            type="button"
            onClick={() => handleShowHelp(inputValue)}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-500/60 hover:bg-slate-800 hover:text-cyan-300 focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none"
            title="แสดงคำสั่งที่รองรับ (?)"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>?</span>
          </button>
          <button
            type="button"
            onClick={onClearScreen}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 font-mono text-[11px] font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:outline-none"
            title="ล้างหน้าจอ Terminal"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
          <button
            type="button"
            onClick={onResetDevice}
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 font-mono text-[11px] font-medium text-amber-300 transition-colors hover:border-amber-400/70 hover:bg-amber-500/20 hover:text-amber-200 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
            title="รีเซ็ตอุปกรณ์นี้กลับค่าเริ่มต้น"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Device</span>
          </button>
        </div>
      </div>

      {/* Scrollable CLI Output */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="flex-1 cursor-text space-y-0.5 overflow-y-auto px-4 py-3 font-mono text-xs leading-6 sm:text-[13px]"
      >
        {lines.map((line) => {
          let toneClass = 'text-slate-200';
          if (line.kind === 'command') {
            toneClass = 'text-cyan-300 font-medium';
          } else if (line.kind === 'error') {
            toneClass = 'text-rose-400';
          } else if (line.kind === 'help') {
            toneClass = 'text-amber-200/90';
          } else if (line.kind === 'system') {
            toneClass = 'text-slate-400';
          }

          return (
            <div key={line.id} className={['whitespace-pre-wrap break-all', toneClass].join(' ')}>
              {line.text || '\u00A0'}
            </div>
          );
        })}

        {/* Active Prompt Input Line */}
        <div className="flex items-center gap-2 pt-1">
          <span className="shrink-0 font-semibold text-emerald-400">
            {prompt}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(event) => {
              setInputValue(event.target.value);
              if (suggestions.length > 0) {
                setSuggestions([]);
              }
            }}
            onKeyDown={handleKeyDown}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-label={`Cisco IOS CLI input for ${deviceState.hostname}`}
            placeholder="พิมพ์คำสั่ง Cisco IOS เช่น enable, conf t, show ip int br (กด Tab หรือ ?)"
            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none sm:text-[13px]"
          />
        </div>
      </div>

      {/* Tab Autocomplete Suggestion Strip */}
      {suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-800 bg-slate-900/90 px-4 py-2 font-mono text-[11px]">
          <span className="text-slate-400">Tab suggestions:</span>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                setInputValue(`${suggestion} `);
                setSuggestions([]);
                inputRef.current?.focus();
              }}
              className="cursor-pointer rounded bg-slate-800 px-2 py-0.5 text-cyan-300 transition-colors hover:bg-cyan-500/20"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Keyboard Shortcuts Hint Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-[#0b1220] px-4 py-1.5 font-mono text-[11px] text-slate-500">
        <span>
          <kbd className="rounded bg-slate-800 px-1 py-0.5 text-slate-300">Enter</kbd> รันคำสั่ง •{' '}
          <kbd className="rounded bg-slate-800 px-1 py-0.5 text-slate-300">Tab</kbd> เติมคำอัตโนมัติ •{' '}
          <kbd className="rounded bg-slate-800 px-1 py-0.5 text-slate-300">?</kbd> ดู Help •{' '}
          <kbd className="rounded bg-slate-800 px-1 py-0.5 text-slate-300">↑/↓</kbd> ประวัติคำสั่ง
        </span>
        <span className="text-cyan-400/80">Cisco IOSv Simulator</span>
      </div>
    </div>
  );
}
