import { AlertTriangle, ArrowLeft, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import type { DemoMission, ShipReadiness } from '../types/mission';
import { formatSecondsHMS, getTimerUrgency } from '../utils/timerLogic';

interface CrisisRecoveryViewProps {
  mission: DemoMission;
  readiness: ShipReadiness;
  remainingSeconds: number;
  isTimerRunning: boolean;
  onReturnToScope: () => void;
}

export function CrisisRecoveryView({
  mission,
  readiness,
  remainingSeconds,
  isTimerRunning,
  onReturnToScope,
}: CrisisRecoveryViewProps) {
  const remainingLocked = mission.scopeItems.filter(
    (item) => item.bucket === 'locked' && !item.done,
  );
  const cutCount = mission.scopeItems.filter((item) => item.bucket === 'kill').length;
  const timerUrgency = getTimerUrgency(remainingSeconds);

  const readinessTone =
    readiness.level === 'healthy'
      ? 'text-emerald-400'
      : readiness.level === 'caution'
        ? 'text-amber-400'
        : 'text-slate-300';

  const barTone =
    readiness.level === 'healthy'
      ? 'bg-emerald-500'
      : readiness.level === 'caution'
        ? 'bg-amber-500'
        : 'bg-slate-400';

  const clockTone =
    timerUrgency === 'critical'
      ? 'text-red-300'
      : timerUrgency === 'caution'
        ? 'text-amber-300'
        : 'text-slate-50';

  return (
    <section
      id="panel-crisis"
      role="tabpanel"
      aria-labelledby="tab-crisis"
      className="space-y-6"
    >
      {/* Standby Mission Control Banner */}
      <div className="rounded-lg border border-red-500/35 bg-[#150E14] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-400">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Panic Mode · Standby</span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
              Crisis Recovery Command — {mission.shortLabel}
            </h1>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              Emergency Panic Mode tools — including instant scope amputation, survival pivot
              plans, and fallback demo scripts — are currently on standby and will be activated
              in a later stage. Your active mission diagnostics remain live below.
            </p>
          </div>

          <button
            type="button"
            onClick={onReturnToScope}
            className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-md border border-slate-700 bg-[#121927] px-4 text-xs font-semibold text-slate-100 whitespace-nowrap transition-colors hover:border-slate-600 hover:bg-[#192336] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Scope Triage</span>
          </button>
        </div>
      </div>

      {/* Live Active Mission Readiness Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-800/90 bg-[#0F1522] p-4">
          <p className="text-xs font-medium text-slate-400">Ship-Readiness</p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className={`font-mono text-2xl font-bold tabular-nums ${readinessTone}`}>
              {readiness.percentage}%
            </span>
            <span className="text-xs font-medium text-slate-300">{readiness.label}</span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full ${barTone}`}
              style={{ width: `${readiness.percentage}%` }}
            />
          </div>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-[#0F1522] p-4">
          <p className="text-xs font-medium text-slate-400">Locked MVP Progress</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold text-slate-50 tabular-nums">
              {readiness.doneCount}/{readiness.totalCount}
            </span>
            <span className="text-xs text-slate-400">shipped</span>
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            {remainingLocked.length} must-ship{' '}
            {remainingLocked.length === 1 ? 'item' : 'items'} still open
          </p>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-[#0F1522] p-4">
          <p className="text-xs font-medium text-slate-400">Time Remaining</p>
          <div className="mt-2 flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span className={`font-mono text-2xl font-bold tabular-nums ${clockTone}`}>
              {formatSecondsHMS(remainingSeconds)}
            </span>
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            {remainingSeconds <= 0
              ? 'Clock expired'
              : isTimerRunning
                ? 'Live countdown active'
                : 'Countdown paused'}
          </p>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-[#0F1522] p-4">
          <p className="text-xs font-medium text-slate-400">Kill-List Protection</p>
          <div className="mt-2 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-red-400" aria-hidden="true" />
            <span className="font-mono text-2xl font-bold text-red-300 tabular-nums">
              {cutCount} traps
            </span>
          </div>
          <p className="mt-2.5 text-xs text-slate-400">Already cut from scope</p>
        </div>
      </div>

      {/* Remaining Must-Ship Blockers List */}
      <div className="rounded-lg border border-slate-800/90 bg-[#0D1320]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Remaining Must-Ship Blockers
            </h2>
            <p className="text-xs text-slate-400">
              Finish these Locked MVP items before touching Stretch goals
            </p>
          </div>
          <span className="font-mono text-xs text-amber-400 tabular-nums">
            {remainingLocked.length} remaining
          </span>
        </div>

        {remainingLocked.length === 0 ? (
          <div className="flex items-center gap-2.5 p-5 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>All Locked MVP items are marked complete. Demo is ready to freeze.</span>
          </div>
        ) : (
          <ul className="divide-y divide-slate-800/80">
            {remainingLocked.map((item) => (
              <li
                key={item.id}
                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-0.5">
                  <h3 className="text-sm font-medium text-slate-100">{item.title}</h3>
                  <p className="text-xs text-slate-400">{item.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-slate-400">
                  <span>{item.ownerName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-semibold text-slate-200 tabular-nums">
                    {item.estimatedHours}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
