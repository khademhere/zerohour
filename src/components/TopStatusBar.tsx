import { AlertTriangle, ChevronDown, Shield } from 'lucide-react';
import type { DemoMission, ShipReadiness } from '../types/mission';
import { CountdownControl } from './CountdownControl';

interface TopStatusBarProps {
  missions: DemoMission[];
  activeMission: DemoMission;
  readiness: ShipReadiness;
  remainingSeconds: number;
  isTimerRunning: boolean;
  isCrisisActive: boolean;
  onSelectMission: (missionId: string) => void;
  onTriggerPanic: () => void;
  onToggleTimerRunning: () => void;
  onAdjustTimerSeconds: (deltaSeconds: number) => void;
  onSetTimerHours: (hours: number) => void;
  onResetTimer: () => void;
}

export function TopStatusBar({
  missions,
  activeMission,
  readiness,
  remainingSeconds,
  isTimerRunning,
  isCrisisActive,
  onSelectMission,
  onTriggerPanic,
  onToggleTimerRunning,
  onAdjustTimerSeconds,
  onSetTimerHours,
  onResetTimer,
}: TopStatusBarProps) {
  const readinessBarColor =
    readiness.level === 'healthy'
      ? 'bg-emerald-500'
      : readiness.level === 'caution'
        ? 'bg-amber-500'
        : 'bg-slate-400';

  const readinessTextColor =
    readiness.level === 'healthy'
      ? 'text-emerald-400'
      : readiness.level === 'caution'
        ? 'text-amber-400'
        : 'text-slate-300';

  const customMissions = missions.filter((m) => m.isCustom);
  const demoMissions = missions.filter((m) => !m.isCustom);

  const renderMissionOptions = () => {
    if (customMissions.length === 0) {
      return demoMissions.map((mission) => (
        <option
          key={mission.id}
          value={mission.id}
          className="bg-[#0F1522] text-slate-100"
        >
          {mission.shortLabel}
        </option>
      ));
    }

    return (
      <>
        <optgroup label="Custom AI Missions" className="bg-[#0F1522] text-emerald-300">
          {customMissions.map((mission) => (
            <option
              key={mission.id}
              value={mission.id}
              className="bg-[#0F1522] text-slate-100"
            >
              {mission.shortLabel}
            </option>
          ))}
        </optgroup>
        <optgroup label="Preloaded Demos" className="bg-[#0F1522] text-slate-400">
          {demoMissions.map((mission) => (
            <option
              key={mission.id}
              value={mission.id}
              className="bg-[#0F1522] text-slate-100"
            >
              {mission.shortLabel}
            </option>
          ))}
        </optgroup>
      </>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B101B]/95 backdrop-blur-md">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
        {/* Row 1 on mobile, single unified row on desktop */}
        <div className="flex min-h-12 items-center justify-between gap-2 py-2 sm:gap-3 lg:min-h-14 lg:gap-4 lg:py-0">
          {/* Left: Brand + Active Project Title + Origin Badge */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span
                className="flex h-7 w-7 items-center justify-center rounded border border-emerald-500/35 bg-emerald-500/10 text-emerald-400"
                aria-hidden="true"
              >
                <Shield className="h-4 w-4" />
              </span>
              <span className="text-[13px] font-bold tracking-[0.1em] text-slate-50 whitespace-nowrap sm:text-sm sm:tracking-[0.14em]">
                ZEROHOUR
              </span>
            </div>

            <span className="hidden h-4 w-px bg-slate-800 sm:block" aria-hidden="true" />

            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden truncate text-sm font-medium text-slate-200 sm:block sm:max-w-[200px] lg:max-w-[240px] xl:max-w-[360px]">
                {activeMission.title}
              </span>
              <span
                data-testid="mission-origin-badge"
                className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap sm:text-[11px] ${
                  activeMission.isCustom
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700/80 bg-slate-800/70 text-slate-300'
                }`}
              >
                {activeMission.isCustom ? 'Custom AI Mission' : 'Preloaded Demo'}
              </span>
            </div>
          </div>

          {/* Right controls on desktop; PANIC MODE button on mobile row 1 */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            {/* Desktop Mission Switcher */}
            <div className="relative hidden lg:block">
              <label htmlFor="mission-switcher-desktop" className="sr-only">
                Switch active demo mission
              </label>
              <select
                id="mission-switcher-desktop"
                aria-label="Switch active demo mission"
                value={activeMission.id}
                onChange={(e) => onSelectMission(e.target.value)}
                className="h-9 w-52 appearance-none rounded-md border border-slate-700/80 bg-[#121927] pl-3 pr-8 text-xs font-medium text-slate-100 transition-colors hover:border-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 xl:w-56"
              >
                {renderMissionOptions()}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>

            {/* Desktop Live Countdown Clock */}
            <div className="hidden lg:block">
              <CountdownControl
                remainingSeconds={remainingSeconds}
                isRunning={isTimerRunning}
                durationHours={activeMission.durationHours}
                onToggleRunning={onToggleTimerRunning}
                onAdjustSeconds={onAdjustTimerSeconds}
                onSetHours={onSetTimerHours}
                onReset={onResetTimer}
              />
            </div>

            {/* Desktop Ship-Readiness Meter */}
            <div
              className="hidden shrink-0 items-center gap-2.5 rounded-md border border-slate-800 bg-[#0F1522] px-3 py-1.5 lg:flex"
              aria-label={`Ship-Readiness ${readiness.percentage} percent (${readiness.doneCount} of ${readiness.totalCount} Locked MVP items complete)`}
            >
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap">
                    Readiness
                  </span>
                  <span
                    data-testid="readiness-percentage"
                    className={`font-mono text-xs font-semibold tabular-nums ${readinessTextColor}`}
                  >
                    {readiness.percentage}%
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${readinessBarColor}`}
                    style={{ width: `${readiness.percentage}%` }}
                  />
                </div>
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                {readiness.doneCount}/{readiness.totalCount}
              </span>
            </div>

            {/* Panic Mode Button (Always visible top-right) */}
            <button
              type="button"
              onClick={onTriggerPanic}
              aria-pressed={isCrisisActive}
              className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold tracking-wide whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs ${
                isCrisisActive
                  ? 'border border-red-400 bg-red-600 text-white'
                  : 'border border-red-500/70 bg-red-600 text-white hover:bg-red-500'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>PANIC MODE</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Row 2: Mission Switcher + Live Clock + Compact Readiness */}
        <div className="flex items-center gap-1.5 border-t border-slate-800/70 py-2 sm:gap-2 lg:hidden">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="mission-switcher-mobile" className="sr-only">
              Switch active demo mission
            </label>
            <select
              id="mission-switcher-mobile"
              aria-label="Switch active demo mission"
              value={activeMission.id}
              onChange={(e) => onSelectMission(e.target.value)}
              className="h-9 w-full appearance-none rounded-md border border-slate-700/80 bg-[#121927] pl-2 pr-6 text-xs font-medium text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            >
              {renderMissionOptions()}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          <CountdownControl
            remainingSeconds={remainingSeconds}
            isRunning={isTimerRunning}
            durationHours={activeMission.durationHours}
            compact
            onToggleRunning={onToggleTimerRunning}
            onAdjustSeconds={onAdjustTimerSeconds}
            onSetHours={onSetTimerHours}
            onReset={onResetTimer}
          />

          <div
            className="flex h-9 shrink-0 flex-col justify-center rounded-md border border-slate-800 bg-[#0F1522] px-2"
            aria-label={`Ship-Readiness ${readiness.percentage} percent`}
          >
            <div className="flex items-center gap-1">
              <span className={`font-mono text-[11px] font-semibold tabular-nums ${readinessTextColor}`}>
                {readiness.percentage}%
              </span>
              <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                {readiness.doneCount}/{readiness.totalCount}
              </span>
            </div>
            <div className="mt-0.5 h-1 w-11 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full ${readinessBarColor}`}
                style={{ width: `${readiness.percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
