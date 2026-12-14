import {
  AlertTriangle,
  ChevronDown,
  FileDown,
  Info,
  RotateCcw,
  Shield,
  ShieldOff,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DemoMission, ShipReadiness } from '../types/mission';
import { CountdownControl } from './CountdownControl';

interface TopStatusBarProps {
  missions: DemoMission[];
  activeMission: DemoMission;
  readiness: ShipReadiness;
  remainingSeconds: number;
  isTimerRunning: boolean;
  isCrisisActive: boolean;
  isPanicModeActive: boolean;
  activeCrisisSummary: string;
  onSelectMission: (missionId: string) => void;
  onTriggerPanic: () => void;
  onStandDownPanic: () => void;
  onOpenCrisisTab: () => void;
  onOpenExportBrief: () => void;
  onOpenResetModal: () => void;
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
  isPanicModeActive,
  activeCrisisSummary,
  onSelectMission,
  onTriggerPanic,
  onStandDownPanic,
  onOpenCrisisTab,
  onOpenExportBrief,
  onOpenResetModal,
  onToggleTimerRunning,
  onAdjustTimerSeconds,
  onSetTimerHours,
  onResetTimer,
}: TopStatusBarProps) {
  const [isReadinessHovered, setIsReadinessHovered] = useState(false);
  const [isReadinessPinned, setIsReadinessPinned] = useState(false);
  const showReadinessTooltip = isReadinessHovered || isReadinessPinned;
  const desktopReadinessRef = useRef<HTMLDivElement | null>(null);
  const mobileReadinessRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showReadinessTooltip) return;
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      const inDesktop = desktopReadinessRef.current?.contains(target);
      const inMobile = mobileReadinessRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setIsReadinessPinned(false);
        setIsReadinessHovered(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsReadinessPinned(false);
        setIsReadinessHovered(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showReadinessTooltip]);

  const stretchCount = activeMission.scopeItems.filter(
    (item) => item.bucket === 'stretch',
  ).length;
  const killCount = activeMission.scopeItems.filter(
    (item) => item.bucket === 'kill',
  ).length;

  const readinessBreakdown =
    readiness.totalCount === 0
      ? 'No Locked MVP deliverables defined yet — Stretch and Kill-List items do not inflate readiness.'
      : `${readiness.doneCount} of ${readiness.totalCount} Locked MVP deliverables completed — Stretch (${stretchCount}) and Kill-List (${killCount}) items do not inflate readiness.`;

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
    <header
      data-testid="top-status-bar"
      data-panic-active={isPanicModeActive ? 'true' : 'false'}
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
        isPanicModeActive
          ? 'border-red-500/60 bg-[#1A0B12]/95 shadow-lg shadow-red-950/35'
          : 'border-slate-800/90 bg-[#0B101B]/95'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-6">
        {/* Row 1 on mobile/tablet, single unified row on desktop */}
        <div className="flex min-h-12 items-center justify-between gap-2 py-2 sm:gap-3 lg:h-14 lg:gap-3 lg:py-0">
          {/* Left: Brand + Active Project Title + Distinct Mode Badge */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded border transition-colors sm:h-7 sm:w-7 ${
                  isPanicModeActive
                    ? 'border-red-500/55 bg-red-500/20 text-red-400'
                    : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                }`}
                aria-hidden="true"
              >
                <Shield className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
              <span className="text-xs font-bold tracking-[0.08em] text-slate-50 whitespace-nowrap sm:text-sm sm:tracking-[0.14em]">
                ZEROHOUR
              </span>
            </div>

            <span
              className={`hidden h-4 w-px sm:block ${
                isPanicModeActive ? 'bg-red-500/35' : 'bg-slate-800'
              }`}
              aria-hidden="true"
            />

            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden truncate text-sm font-medium text-slate-200 sm:block sm:max-w-[160px] lg:max-w-[175px] xl:max-w-[230px]">
                {activeMission.title}
              </span>
              <span
                data-testid="mission-origin-badge"
                title={
                  activeMission.isCustom
                    ? 'Custom AI Mission generated via Gemini Flash'
                    : 'Preloaded Demo scenario (uses 0 API calls)'
                }
                className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider whitespace-nowrap sm:text-[10px] ${
                  activeMission.isCustom
                    ? 'border-emerald-500/55 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700/90 bg-slate-800/80 text-slate-300'
                }`}
              >
                {activeMission.isCustom ? (
                  <>
                    <span className="sm:hidden">AI PLAN</span>
                    <span className="hidden sm:inline">CUSTOM AI MISSION</span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">DEMO</span>
                    <span className="hidden sm:inline xl:hidden">PRELOADED DEMO</span>
                    <span className="hidden xl:inline">PRELOADED DEMO (0 API CALLS)</span>
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Right controls on desktop; Reset + Export + PANIC MODE on mobile row 1 */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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
                className={`h-9 w-44 appearance-none rounded-md border pl-2.5 pr-7 text-xs font-medium text-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 xl:w-48 ${
                  isPanicModeActive
                    ? 'border-red-500/40 bg-[#1D1119] hover:border-red-400/60'
                    : 'border-slate-700/80 bg-[#121927] hover:border-slate-600'
                }`}
              >
                {renderMissionOptions()}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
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

            {/* Desktop Ship-Readiness Meter with Hover & Click Math Tooltip */}
            <div
              ref={desktopReadinessRef}
              className="relative hidden lg:block"
              onMouseEnter={() => setIsReadinessHovered(true)}
              onMouseLeave={() => setIsReadinessHovered(false)}
            >
              <button
                type="button"
                data-testid="readiness-meter-trigger"
                aria-expanded={showReadinessTooltip}
                aria-label={`Ship-Readiness ${readiness.percentage} percent (${readiness.doneCount} of ${readiness.totalCount} Locked MVP items complete). Activate for breakdown.`}
                onClick={() => setIsReadinessPinned((prev) => !prev)}
                className={`flex shrink-0 items-center gap-2 rounded-md border px-2.5 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                  isPanicModeActive
                    ? 'border-red-500/30 bg-[#160D15] hover:border-red-400/50'
                    : 'border-slate-800 bg-[#0F1522] hover:border-slate-700'
                }`}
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
                  <div className="mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-slate-800 xl:w-20">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${readinessBarColor}`}
                      style={{ width: `${readiness.percentage}%` }}
                    />
                  </div>
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                  {readiness.doneCount}/{readiness.totalCount}
                </span>
                <Info className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
              </button>

              {showReadinessTooltip && (
                <div
                  role="tooltip"
                  data-testid="readiness-tooltip"
                  className="absolute right-0 top-full z-40 mt-2 w-72 rounded-lg border border-slate-700/90 bg-[#0F1522] p-3 text-xs leading-relaxed text-slate-200 shadow-xl shadow-black/60"
                >
                  <p className="font-semibold text-emerald-300">
                    Ship-Readiness Calculation
                  </p>
                  <p className="mt-1 text-slate-300">{readinessBreakdown}</p>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-800 pt-2 font-mono text-[11px] text-slate-400 tabular-nums">
                    <span>MVP: {readiness.doneCount}/{readiness.totalCount}</span>
                    <span>Stretch: {stretchCount}</span>
                    <span>Kill: {killCount}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Reset / Clear Saved Data Button */}
            <button
              type="button"
              data-testid="top-reset-data-button"
              onClick={onOpenResetModal}
              aria-label="Reset Demo or Clear Saved Data"
              title="Reset Demo / Clear Saved Data"
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:h-9 sm:w-9 ${
                isPanicModeActive
                  ? 'border-red-500/35 bg-[#1D1119] text-slate-300 hover:border-amber-400/60 hover:text-amber-200'
                  : 'border-slate-700/90 bg-[#121927] text-slate-300 hover:border-slate-500 hover:bg-[#192336] hover:text-slate-50'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>

            {/* Export Brief Button */}
            <button
              type="button"
              data-testid="top-export-brief-button"
              onClick={onOpenExportBrief}
              aria-label="Export Brief"
              title="Export Sprint Brief"
              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center gap-1.5 rounded-md border text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:h-9 sm:w-auto sm:px-2.5 ${
                isPanicModeActive
                  ? 'border-red-500/35 bg-[#1D1119] text-slate-100 hover:border-red-400/60 hover:bg-[#271521]'
                  : 'border-slate-700/90 bg-[#121927] text-slate-200 hover:border-slate-500 hover:bg-[#192336] hover:text-slate-50'
              }`}
            >
              <FileDown className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span className="hidden sm:inline">Export Brief</span>
            </button>

            {/* Panic Mode Button (Always visible top-right) */}
            <button
              type="button"
              data-testid="top-panic-button"
              onClick={onTriggerPanic}
              aria-pressed={isPanicModeActive}
              className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-[11px] font-semibold tracking-wide whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs ${
                isPanicModeActive
                  ? 'border border-amber-400/80 bg-red-600 text-white shadow-sm shadow-red-600/50 hover:bg-red-500'
                  : isCrisisActive
                    ? 'border border-red-400 bg-red-600 text-white hover:bg-red-500'
                    : 'border border-red-500/70 bg-red-600 text-white hover:bg-red-500'
              }`}
            >
              {isPanicModeActive ? (
                <>
                  <span
                    className="h-2 w-2 shrink-0 rounded-full bg-amber-300 animate-pulse"
                    aria-hidden="true"
                  />
                  <span>PANIC ACTIVE</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>PANIC MODE</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Row 2: Mission Switcher + Live Clock + Tappable Readiness Badge */}
        <div
          className={`flex items-center gap-1.5 border-t py-2 sm:gap-2 lg:hidden ${
            isPanicModeActive ? 'border-red-500/25' : 'border-slate-800/70'
          }`}
        >
          <div className="relative min-w-0 flex-1">
            <label htmlFor="mission-switcher-mobile" className="sr-only">
              Switch active demo mission
            </label>
            <select
              id="mission-switcher-mobile"
              aria-label="Switch active demo mission"
              value={activeMission.id}
              onChange={(e) => onSelectMission(e.target.value)}
              className={`h-9 w-full appearance-none rounded-md border pl-2 pr-6 text-xs font-medium text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                isPanicModeActive
                  ? 'border-red-500/40 bg-[#1D1119]'
                  : 'border-slate-700/80 bg-[#121927]'
              }`}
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

          <div ref={mobileReadinessRef} className="relative shrink-0">
            <button
              type="button"
              data-testid="readiness-meter-trigger-mobile"
              aria-expanded={showReadinessTooltip}
              aria-label={`Ship-Readiness ${readiness.percentage} percent. Tap for breakdown.`}
              onClick={() => setIsReadinessPinned((prev) => !prev)}
              className={`flex h-9 shrink-0 flex-col justify-center rounded-md border px-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
                isPanicModeActive
                  ? 'border-red-500/35 bg-[#160D15]'
                  : 'border-slate-800 bg-[#0F1522]'
              }`}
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
            </button>

            {showReadinessTooltip && (
              <div
                role="tooltip"
                data-testid="readiness-tooltip-mobile"
                className="absolute right-0 top-full z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-slate-700/90 bg-[#0F1522] p-3 text-xs leading-relaxed text-slate-200 shadow-xl shadow-black/60"
              >
                <p className="font-semibold text-emerald-300">
                  Ship-Readiness Calculation
                </p>
                <p className="mt-1 text-slate-300">{readinessBreakdown}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Persistent High-Alert Crisis Banner when Panic Mode is Active */}
      {isPanicModeActive && (
        <div
          data-testid="panic-alert-banner"
          role="status"
          className="border-t border-red-500/40 bg-[#250E16]/95"
        >
          <div className="mx-auto flex min-h-9 max-w-[1440px] items-center justify-between gap-2 px-3.5 py-1 sm:px-6 lg:h-9 lg:py-0">
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded border border-red-400/50 bg-red-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-red-200 whitespace-nowrap">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-pulse"
                  aria-hidden="true"
                />
                <span>PANIC MODE ACTIVE</span>
              </span>
              <span className="truncate text-red-100/95">
                {activeCrisisSummary || 'Emergency survival pivot engaged'}
              </span>
              <span className="hidden shrink-0 font-mono text-[11px] text-amber-300 md:inline">
                · Stretch Frozen
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {!isCrisisActive && (
                <button
                  type="button"
                  onClick={onOpenCrisisTab}
                  className="inline-flex h-6 items-center rounded border border-amber-400/45 bg-amber-500/15 px-2 text-[11px] font-semibold text-amber-200 whitespace-nowrap transition-colors hover:bg-amber-500/25"
                >
                  View Pivot
                </button>
              )}
              <button
                type="button"
                data-testid="top-stand-down-button"
                onClick={onStandDownPanic}
                className="inline-flex h-6 items-center gap-1 rounded border border-slate-400/45 bg-[#121622] px-2 text-[11px] font-semibold text-slate-100 whitespace-nowrap transition-colors hover:border-slate-300 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-300"
              >
                <ShieldOff className="h-3 w-3 shrink-0 text-amber-300" aria-hidden="true" />
                <span className="hidden sm:inline">Stand Down / </span>
                <span>Exit Panic Mode</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
