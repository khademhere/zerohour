import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  FileDown,
  FlaskConical,
  ListChecks,
  MessageSquareQuote,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Zap,
} from 'lucide-react';
import type { DemoMission, MissionPanicState, ShipReadiness } from '../types/mission';
import { computeFallbackProgress } from '../utils/panicLogic';
import { formatSecondsHMS, getTimerUrgency } from '../utils/timerLogic';
import { CrisisTriggerPanel } from './CrisisTriggerPanel';

interface CrisisRecoveryViewProps {
  mission: DemoMission;
  readiness: ShipReadiness;
  remainingSeconds: number;
  isTimerRunning: boolean;
  panicState: MissionPanicState;
  isGeneratingPivot: boolean;
  pivotError: string | null;
  onTriggerLivePivot: (crisisSummary: string) => void;
  onTriggerInstantPreview: (crisisSummary: string) => void;
  onClearPivotError: () => void;
  onStandDownPanic: () => void;
  onReactivateLastPivot: () => void;
  onToggleFallbackStep: (stepId: string) => void;
  onOpenChangeCrisisModal: () => void;
  onOpenExportBrief: () => void;
  onReturnToScope: () => void;
}

export function CrisisRecoveryView({
  mission,
  readiness,
  remainingSeconds,
  isTimerRunning,
  panicState,
  isGeneratingPivot,
  pivotError,
  onTriggerLivePivot,
  onTriggerInstantPreview,
  onClearPivotError,
  onStandDownPanic,
  onReactivateLastPivot,
  onToggleFallbackStep,
  onOpenChangeCrisisModal,
  onOpenExportBrief,
  onReturnToScope,
}: CrisisRecoveryViewProps) {
  const remainingLocked = mission.scopeItems.filter(
    (item) => item.bucket === 'locked' && !item.done,
  );
  const cutCount = mission.scopeItems.filter((item) => item.bucket === 'kill').length;
  const timerUrgency = getTimerUrgency(remainingSeconds);

  const isPanicActive = panicState.isActive && panicState.pivotPlan !== null;
  const activePlan = panicState.pivotPlan;
  const fallbackProgress = computeFallbackProgress(activePlan);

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
      {/* ACTIVE PANIC MODE: High-Alert Banner + 3-Card Structured Survival Pivot Plan */}
      {isPanicActive && activePlan ? (
        <>
          {/* High-Alert War-Room Active Header */}
          <div
            data-testid="crisis-active-banner"
            className="rounded-lg border border-red-500/60 bg-gradient-to-br from-[#230D15] via-[#170C14] to-[#12111B] p-5 shadow-lg shadow-red-950/30 sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
              <div className="min-w-0 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded border border-red-400/60 bg-red-500/20 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-red-200">
                    <span
                      className="h-2 w-2 rounded-full bg-amber-300 animate-pulse"
                      aria-hidden="true"
                    />
                    <span>PANIC MODE ACTIVE</span>
                  </span>

                  <span
                    data-testid="pivot-source-badge"
                    className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      activePlan.source === 'ai'
                        ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                        : 'border-amber-500/45 bg-amber-500/15 text-amber-200'
                    }`}
                  >
                    {activePlan.source === 'ai' ? (
                      <>
                        <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                        <span>Live AI Survival Pivot</span>
                      </>
                    ) : (
                      <>
                        <Zap className="h-3 w-3" aria-hidden="true" />
                        <span>Instant Demo Pivot · Zero API Calls</span>
                      </>
                    )}
                  </span>
                </div>

                <h1 className="text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl [text-wrap:balance]">
                  {activePlan.headline}
                </h1>

                <p className="text-sm leading-relaxed text-red-100/90">
                  <span className="font-semibold text-amber-300">Active Emergency:</span>{' '}
                  {panicState.selectedCrisis || activePlan.crisisSummary}
                </p>

                <p className="text-xs text-slate-300">
                  Stretch features on Scope Triage are{' '}
                  <span className="font-semibold text-amber-300">FROZEN</span>. Execute the
                  survival checklist below while keeping Locked MVP live.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="crisis-export-brief-button"
                  onClick={onOpenExportBrief}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-emerald-500/55 bg-emerald-600/20 px-3.5 text-xs font-semibold text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-600/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <FileDown className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  <span>Export Survival &amp; Sprint Brief</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenChangeCrisisModal}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-red-500/45 bg-[#1B1018] px-3 text-xs font-semibold text-red-200 whitespace-nowrap transition-colors hover:border-red-400 hover:bg-red-950/60"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Change Crisis</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnToScope}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-700 bg-[#121927] px-3 text-xs font-semibold text-slate-100 whitespace-nowrap transition-colors hover:border-slate-600 hover:bg-[#192336]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Scope Triage</span>
                </button>
                <button
                  type="button"
                  data-testid="crisis-stand-down-button"
                  onClick={onStandDownPanic}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-amber-400/55 bg-amber-500/15 px-3.5 text-xs font-semibold text-amber-100 whitespace-nowrap transition-colors hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  <ShieldOff className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  <span>Stand Down / Exit Panic Mode</span>
                </button>
              </div>
            </div>
          </div>

          {/* CARD 1: Keep Live vs. Fake / Mock Cleanly */}
          <div
            data-testid="pivot-card-keep-vs-mock"
            className="rounded-lg border border-slate-800/95 bg-[#0D1320]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-semibold text-slate-50">
                    1. Keep Live vs. Fake / Mock Cleanly
                  </h2>
                  <p className="text-xs text-slate-400">
                    Immediate triage boundary — stop debugging broken plumbing that does not win
                    points
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] font-semibold text-slate-300 tabular-nums">
                {activePlan.keepLive.length} LIVE · {activePlan.mockCleanly.length} MOCK
              </span>
            </div>

            <div className="grid grid-cols-1 divide-y divide-slate-800/80 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              {/* Keep Live Column */}
              <div className="p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Keep Live (Must Work for Judges)
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
                    {activePlan.keepLive.length}
                  </span>
                </div>
                <ul className="space-y-3">
                  {activePlan.keepLive.map((item, idx) => (
                    <li
                      key={`${item.feature}-${idx}`}
                      className="rounded-md border border-emerald-500/25 bg-[#0E1922] p-3.5"
                    >
                      <p className="text-sm font-semibold text-slate-50">{item.feature}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {item.reason}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Fake / Mock Cleanly Column */}
              <div className="p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Fake / Mock Cleanly Right Now
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-amber-400 tabular-nums">
                    {activePlan.mockCleanly.length}
                  </span>
                </div>
                <ul className="space-y-3">
                  {activePlan.mockCleanly.map((item, idx) => (
                    <li
                      key={`${item.feature}-${idx}`}
                      className="rounded-md border border-amber-500/25 bg-[#191514] p-3.5"
                    >
                      <p className="text-sm font-semibold text-amber-100">{item.feature}</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {item.reason}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* CARD 2 & CARD 3 Grid: Fallback Demo Strategy + Judge-Proof Q&A */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* CARD 2: Interactive Checkable Step-by-Step Fallback Demo Strategy */}
            <div
              data-testid="pivot-card-fallback-steps"
              className="rounded-lg border border-red-500/35 bg-[#0D1320] lg:col-span-7"
            >
              <div className="border-b border-slate-800/90 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <ListChecks className="h-4 w-4 text-red-400" aria-hidden="true" />
                    <div>
                      <h2 className="text-sm font-semibold text-slate-50">
                        2. Step-by-Step Fallback Demo Strategy
                      </h2>
                      <p className="text-xs text-slate-400">
                        Check off each emergency action in order — saved automatically
                      </p>
                    </div>
                  </div>
                  <span
                    data-testid="fallback-progress-badge"
                    className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                      fallbackProgress.doneCount === fallbackProgress.totalCount &&
                      fallbackProgress.totalCount > 0
                        ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    }`}
                  >
                    {fallbackProgress.doneCount}/{fallbackProgress.totalCount} DONE
                  </span>
                </div>

                {/* Live Fallback Checklist Progress Bar */}
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                    style={{ width: `${fallbackProgress.percentage}%` }}
                  />
                </div>
              </div>

              <ul className="divide-y divide-slate-800/80">
                {activePlan.fallbackSteps.map((step, idx) => (
                  <li key={step.id} className="px-5 py-4">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={step.done}
                      data-testid={`fallback-step-${step.id}`}
                      onClick={() => onToggleFallbackStep(step.id)}
                      className="group flex w-full items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                          step.done
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                            : 'border-slate-600 bg-[#0B101B] text-transparent group-hover:border-slate-400'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />
                      </span>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold leading-snug transition-colors ${
                              step.done
                                ? 'text-slate-400 line-through decoration-emerald-500/50'
                                : 'text-slate-50'
                            }`}
                          >
                            <span className="mr-1.5 font-mono text-xs text-red-400">
                              0{idx + 1}.
                            </span>
                            {step.title}
                          </span>
                          {step.ownerHint && (
                            <span className="rounded border border-slate-700/80 bg-[#121927] px-2 py-0.5 font-mono text-[10px] font-medium text-slate-300">
                              {step.ownerHint}
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-xs leading-relaxed ${
                            step.done ? 'text-slate-500' : 'text-slate-300'
                          }`}
                        >
                          {step.detail}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* CARD 3: Judge-Proof Q&A Talking Points */}
            <div
              data-testid="pivot-card-judge-qa"
              className="rounded-lg border border-slate-800/95 bg-[#0D1320] lg:col-span-5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <MessageSquareQuote className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-50">
                      3. Judge-Proof Q&amp;A Talking Points
                    </h2>
                    <p className="text-xs text-slate-400">
                      Calm, honest answers if judges probe your mocks or cuts
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] font-semibold text-amber-300 tabular-nums">
                  {activePlan.judgeQA.length} Q&amp;A
                </span>
              </div>

              <ul className="divide-y divide-slate-800/80">
                {activePlan.judgeQA.map((qa) => (
                  <li key={qa.id} className="space-y-2 px-5 py-4">
                    <p className="text-xs font-semibold leading-relaxed text-amber-200">
                      <span className="mr-1.5 font-mono text-amber-400">Q:</span>
                      {qa.question}
                    </p>
                    <p className="rounded border border-slate-800 bg-[#121927] p-3 text-xs leading-relaxed text-slate-200">
                      <span className="mr-1.5 font-mono font-semibold text-emerald-400">A:</span>
                      {qa.answer}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      ) : (
        /* STANDBY MODE: Inline Crisis Trigger Panel + Optional Preserved Last Pivot */
        <>
          <div className="rounded-lg border border-red-500/40 bg-[#150E14] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 border-b border-red-500/25 pb-5 sm:flex-row sm:items-start">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-red-400">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Panic Mode · Standby</span>
                </div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
                  Emergency Crisis Trigger — {mission.shortLabel}
                </h1>
                <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
                  When a deployment breaks, an API fails, or the clock turns critical, activate
                  Panic Mode to freeze Stretch goals and lock in a judge-proof fallback demo plan.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 self-start">
                <button
                  type="button"
                  data-testid="crisis-export-brief-button"
                  onClick={onOpenExportBrief}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-emerald-500/45 bg-emerald-600/15 px-3.5 text-xs font-semibold text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-600/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <FileDown className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  <span>Export Survival &amp; Sprint Brief</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnToScope}
                  className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-slate-700 bg-[#121927] px-3.5 text-xs font-semibold text-slate-100 whitespace-nowrap transition-colors hover:border-slate-600 hover:bg-[#192336] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Scope Triage</span>
                </button>
              </div>
            </div>

            <div className="pt-5">
              <CrisisTriggerPanel
                mission={mission}
                initialCrisis={panicState.selectedCrisis}
                isGenerating={isGeneratingPivot}
                errorMessage={pivotError}
                onTriggerLivePivot={onTriggerLivePivot}
                onTriggerInstantPreview={onTriggerInstantPreview}
                onClearError={onClearPivotError}
              />
            </div>
          </div>

          {/* Preserved Last Survival Pivot (Available after Stand Down) */}
          {activePlan && (
            <div
              data-testid="preserved-last-pivot"
              className="flex flex-col justify-between gap-4 rounded-lg border border-amber-500/35 bg-[#151316] p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    Last Survival Pivot (Saved on Standby)
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    · {fallbackProgress.doneCount}/{fallbackProgress.totalCount} checklist steps
                    done
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-100">{activePlan.headline}</p>
                <p className="text-xs text-slate-400">
                  Emergency: {panicState.selectedCrisis || activePlan.crisisSummary}
                </p>
              </div>

              <button
                type="button"
                data-testid="reactivate-pivot-button"
                onClick={onReactivateLastPivot}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-md border border-red-500/55 bg-red-600/20 px-3.5 text-xs font-semibold text-red-200 whitespace-nowrap transition-colors hover:bg-red-600/35 sm:self-center"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Re-Activate Panic Mode</span>
              </button>
            </div>
          )}
        </>
      )}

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
