import { useLocation } from 'react-router-dom';
import { Flame, Menu, Moon, Sun, Terminal } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useProgress } from '../../context/ProgressContext';
import { getActiveNavItem } from './navItems';

export interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { progress } = useProgress();

  const activeNav = getActiveNavItem(pathname);
  const completedCount =
    progress.completedSections.length + progress.completedLabs.length;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200/90 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800/90 dark:bg-[#0b1120]/90">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="เปิดเมนูนำทาง"
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-cyan-500/50 hover:text-cyan-600 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-cyan-300"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg dark:text-slate-100">
              {activeNav.labelEn}
            </h1>
            <span className="hidden rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-cyan-700 sm:inline-flex dark:text-cyan-300">
              NOC READY
            </span>
          </div>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {activeNav.labelTh}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Quick Progress Telemetry Pill */}
        <div
          aria-label="สรุปความคืบหน้าการเรียน"
          className="hidden items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:flex dark:border-slate-800 dark:bg-slate-900/80"
        >
          <span className="inline-flex items-center gap-1.5 font-mono text-slate-700 dark:text-slate-300">
            <Terminal className="h-3.5 w-3.5 text-cyan-500" />
            <span>{completedCount} Done</span>
          </span>
          <span className="h-3.5 w-px bg-slate-300 dark:bg-slate-700" />
          <span className="inline-flex items-center gap-1 font-mono text-amber-700 dark:text-amber-300">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span>{progress.studyStreakDays}d</span>
          </span>
        </div>

        {/* Dual Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'
          }
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-cyan-500/50 hover:text-cyan-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-cyan-400/50 dark:hover:text-cyan-300"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-cyan-600" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
