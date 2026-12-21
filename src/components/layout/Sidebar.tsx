import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Radio,
  ShieldCheck,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from './navItems';

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarBrand({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-3 overflow-hidden">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300">
        <Radio className="h-5 w-5" />
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
            CCNA Mastery
          </p>
          <p className="truncate font-mono text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
            200-301 v1.1 HUB
          </p>
        </div>
      )}
    </div>
  );
}

function SidebarNavLinks({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="เมนูหลัก" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            title={collapsed ? `${item.labelEn} — ${item.labelTh}` : undefined}
            className={({ isActive }) =>
              [
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-cyan-500/12 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100',
                collapsed ? 'justify-center px-2' : '',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-0 w-1 rounded-r-full bg-cyan-500 dark:bg-cyan-400"
                  />
                )}
                <Icon
                  className={[
                    'h-4.5 w-4.5 shrink-0 transition-colors',
                    isActive
                      ? 'text-cyan-600 dark:text-cyan-300'
                      : 'text-slate-500 group-hover:text-slate-800 dark:text-slate-400 dark:group-hover:text-slate-200',
                  ].join(' ')}
                />
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="truncate leading-tight">{item.labelEn}</div>
                    <div className="truncate text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      {item.labelTh}
                    </div>
                  </div>
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop Collapsible Rail */}
      <aside
        aria-label="แถบนำทางด้านข้าง"
        className={[
          'hidden shrink-0 flex-col border-r border-slate-200/90 bg-white transition-[width] duration-200 ease-out lg:sticky lg:top-0 lg:flex lg:h-screen dark:border-slate-800/90 dark:bg-[#0e1526]',
          collapsed ? 'w-[76px]' : 'w-68',
        ].join(' ')}
      >
        <div
          className={[
            'flex h-16 items-center border-b border-slate-200/90 px-4 dark:border-slate-800/90',
            collapsed ? 'justify-center' : 'justify-between',
          ].join(' ')}
        >
          <SidebarBrand collapsed={collapsed} />
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="ย่อแถบด้านข้าง"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        <SidebarNavLinks collapsed={collapsed} />

        <div className="border-t border-slate-200/90 p-3 dark:border-slate-800/90">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="ขยายแถบด้านข้าง"
              className="mx-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span>Blueprint 200-301 v1.1</span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                ข้อมูลความคืบหน้าบันทึกอัตโนมัติในเบราว์เซอร์ (Local-First)
              </p>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="เมนูนำทางมือถือ"
        >
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0e1526]">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <SidebarBrand collapsed={false} />
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="ปิดเมนูนำทาง"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <SidebarNavLinks collapsed={false} onNavigate={onCloseMobile} />

            <div className="border-t border-slate-200 p-3 dark:border-slate-800">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  <span>Blueprint 200-301 v1.1</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  รองรับการเรียนและฝึกทำข้อสอบแบบออฟไลน์เต็มรูปแบบ
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
