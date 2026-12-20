import { useState, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  badge?: string | number;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  activeId?: string;
  defaultActiveId?: string;
  onChange?: (id: string) => void;
  className?: string;
}

export function Tabs({
  items,
  activeId,
  defaultActiveId,
  onChange,
  className = '',
}: TabsProps) {
  const [internalId, setInternalId] = useState<string>(
    defaultActiveId ?? items[0]?.id ?? '',
  );

  const currentId = activeId ?? internalId;
  const activeTab = items.find((item) => item.id === currentId) ?? items[0];

  const handleSelect = (id: string) => {
    if (activeId === undefined) {
      setInternalId(id);
    }
    onChange?.(id);
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className={['w-full', className].join(' ')}>
      <div
        role="tablist"
        className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/70"
      >
        {items.map((item) => {
          const isSelected = item.id === activeTab?.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelect(item.id)}
              className={[
                'inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150',
                isSelected
                  ? 'bg-white text-cyan-700 shadow-xs dark:bg-[#11192c] dark:text-cyan-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
              ].join(' ')}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={[
                    'rounded-md px-1.5 py-0.5 font-mono text-[11px]',
                    isSelected
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                      : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
                  ].join(' ')}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab && (
        <div role="tabpanel" className="mt-4">
          {activeTab.content}
        </div>
      )}
    </div>
  );
}
