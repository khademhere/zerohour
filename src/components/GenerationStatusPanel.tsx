import {
  AlertTriangle,
  Check,
  Loader2,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export const GENERATION_STAGES = [
  'Analyzing team skill mix...',
  'Cutting scope traps...',
  'Building parallel timeline...',
  'Locking war-room workspace...',
] as const;

interface GenerationStatusPanelProps {
  isGenerating: boolean;
  errorMessage: string | null;
  errorCode?: string | null;
  onRetry: () => void;
  onLoadInstantDemo: () => void;
}

export function GenerationStatusPanel({
  isGenerating,
  errorMessage,
  errorCode,
  onRetry,
  onLoadInstantDemo,
}: GenerationStatusPanelProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  useEffect(() => {
    if (!isGenerating) {
      setActiveStageIdx(0);
      return;
    }

    setActiveStageIdx(0);
    const interval = window.setInterval(() => {
      setActiveStageIdx((prev) =>
        prev < GENERATION_STAGES.length - 1 ? prev + 1 : prev,
      );
    }, 1500);

    return () => window.clearInterval(interval);
  }, [isGenerating]);

  if (isGenerating) {
    return (
      <div
        data-testid="generation-loading-panel"
        role="status"
        aria-live="polite"
        className="rounded-lg border border-emerald-500/45 bg-[#0D1A21] p-5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-emerald-500/20 pb-3">
          <div className="flex items-center gap-2">
            <Loader2
              className="h-4 w-4 animate-spin text-emerald-400"
              aria-hidden="true"
            />
            <h3 className="text-sm font-semibold text-emerald-200">
              Synthesizing War-Room Plan
            </h3>
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-400 tabular-nums">
            STAGE 0{activeStageIdx + 1}/0{GENERATION_STAGES.length}
          </span>
        </div>

        <ol className="mt-3.5 space-y-2.5">
          {GENERATION_STAGES.map((label, idx) => {
            const isComplete = idx < activeStageIdx;
            const isCurrent = idx === activeStageIdx;
            return (
              <li
                key={label}
                className="flex items-center gap-2.5 text-xs"
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border font-mono text-[10px] ${
                    isComplete
                      ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                      : isCurrent
                        ? 'border-emerald-400/70 bg-emerald-500/10 text-emerald-200'
                        : 'border-slate-800 bg-[#0B111C] text-slate-600'
                  }`}
                >
                  {isComplete ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    idx + 1
                  )}
                </span>
                <span
                  className={
                    isComplete
                      ? 'text-emerald-300/85'
                      : isCurrent
                        ? 'font-medium text-slate-100'
                        : 'text-slate-500'
                  }
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>

        <p className="mt-3.5 border-t border-emerald-500/15 pt-2.5 text-[11px] text-slate-400">
          Single-call Gemini Flash request active. Controls locked to protect quota.
        </p>
      </div>
    );
  }

  if (errorMessage) {
    const isRateLimit = errorCode === 'RATE_LIMITED' || errorCode === 'QUOTA_EXCEEDED';
    return (
      <div
        data-testid="generation-error-panel"
        role="alert"
        className={`rounded-lg border p-5 ${
          isRateLimit
            ? 'border-amber-500/55 bg-[#1B160E]'
            : 'border-red-500/55 bg-[#1C1016]'
        }`}
      >
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className={`mt-0.5 h-4 w-4 shrink-0 ${
              isRateLimit ? 'text-amber-400' : 'text-red-400'
            }`}
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h3
              className={`text-sm font-semibold ${
                isRateLimit ? 'text-amber-200' : 'text-red-200'
              }`}
            >
              {isRateLimit
                ? 'Free-Tier Rate Limit Reached'
                : 'War-Room Plan Generation Failed'}
            </h3>
            <p className="text-xs leading-relaxed text-slate-200">
              {errorMessage}
            </p>
            <p className="text-[11px] text-slate-400">
              Your Mission Setup form inputs and existing workspace remain untouched.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3.5">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-emerald-500/60 bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry Generation</span>
          </button>

          <button
            type="button"
            onClick={onLoadInstantDemo}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-700 bg-[#151E30] px-3.5 text-xs font-semibold text-slate-100 transition-colors hover:border-slate-500 hover:bg-[#1C283F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            <Zap className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>Load Instant Demo Instead</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
}
