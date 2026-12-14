import { AlertOctagon, CalendarClock, KanbanSquare, SlidersHorizontal } from 'lucide-react';
import type { ComponentType } from 'react';
import type { WorkspaceTab } from '../types/mission';

interface WorkspaceTabsProps {
  activeTab: WorkspaceTab;
  isPanicModeActive?: boolean;
  onSelectTab: (tab: WorkspaceTab) => void;
}

interface TabItem {
  id: WorkspaceTab;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const TABS: TabItem[] = [
  { id: 'scope', label: 'Scope Triage', icon: KanbanSquare },
  { id: 'timeline', label: 'Team Timeline', icon: CalendarClock },
  { id: 'setup', label: 'Mission Setup', icon: SlidersHorizontal },
  { id: 'crisis', label: 'Crisis Recovery', icon: AlertOctagon },
];

export function WorkspaceTabs({
  activeTab,
  isPanicModeActive = false,
  onSelectTab,
}: WorkspaceTabsProps) {
  return (
    <nav
      aria-label="Mission workspaces"
      className={`border-b transition-colors lg:sticky lg:z-20 ${
        isPanicModeActive
          ? 'border-red-500/35 bg-[#120D14] lg:top-[92px]'
          : 'border-slate-800/80 bg-[#0D1320] lg:top-14'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <div
          role="tablist"
          aria-label="ZeroHour views"
          className="grid grid-cols-2 gap-x-2 sm:flex sm:items-center sm:gap-2"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isCrisis = tab.id === 'crisis';

            const activeClasses = isCrisis
              ? 'border-red-500 text-red-300'
              : 'border-emerald-500 text-slate-50';

            const inactiveClasses = isCrisis
              ? isPanicModeActive
                ? 'border-transparent text-red-300/90 hover:border-red-500/50 hover:text-red-200'
                : 'border-transparent text-slate-400 hover:border-red-500/40 hover:text-red-200'
              : 'border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200';

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 border-b-2 px-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500 sm:justify-start sm:px-4 sm:text-sm ${
                  isActive ? activeClasses : inactiveClasses
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                {isCrisis && isPanicModeActive && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-red-500 animate-pulse"
                    aria-label="Panic Mode active"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
