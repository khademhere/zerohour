import {
  AlertCircle,
  AlertTriangle,
  Check,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { QUICK_CRISIS_PRESETS } from '../data/demoPivots';
import type { DemoMission } from '../types/mission';

const PIVOT_LOADING_STAGES = [
  'Locking non-critical scope...',
  'Calculating fallback demo path...',
  'Drafting judge Q&A shield...',
] as const;

interface CrisisTriggerPanelProps {
  mission: DemoMission;
  initialCrisis?: string;
  isGenerating: boolean;
  errorMessage: string | null;
  onTriggerLivePivot: (crisisSummary: string) => void;
  onTriggerInstantPreview: (crisisSummary: string) => void;
  onClearError?: () => void;
  compact?: boolean;
}

export function CrisisTriggerPanel({
  mission,
  initialCrisis = '',
  isGenerating,
  errorMessage,
  onTriggerLivePivot,
  onTriggerInstantPreview,
  onClearError,
  compact = false,
}: CrisisTriggerPanelProps) {
  const [crisisText, setCrisisText] = useState(
    initialCrisis || QUICK_CRISIS_PRESETS[0],
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (initialCrisis) {
      setCrisisText(initialCrisis);
    }
  }, [initialCrisis, mission.id]);

  useEffect(() => {
    if (!isGenerating) {
      setStageIdx(0);
      return;
    }
    setStageIdx(0);
    const interval = window.setInterval(() => {
      setStageIdx((prev) =>
        prev < PIVOT_LOADING_STAGES.length - 1 ? prev + 1 : prev,
      );
    }, 1400);
    return () => window.clearInterval(interval);
  }, [isGenerating]);

  const handleSelectPreset = (preset: string) => {
    if (isGenerating) return;
    setCrisisText(preset);
    setValidationError(null);
    onClearError?.();
  };

  const handleLiveSubmit = () => {
    if (isGenerating) return;
    const trimmed = crisisText.trim();
    if (trimmed.length < 3) {
      setValidationError(
        'Select a crisis preset or enter a short description of what broke.',
      );
      return;
    }
    setValidationError(null);
    onTriggerLivePivot(trimmed);
  };

  const handleInstantPreview = () => {
    if (isGenerating) return;
    setValidationError(null);
    const summary = crisisText.trim() || QUICK_CRISIS_PRESETS[0];
    onTriggerInstantPreview(summary);
  };

  return (
    <div
      data-testid="crisis-trigger-panel"
      className={compact ? 'space-y-4' : 'space-y-5'}
    >
      {/* Quick Crisis Presets */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-200">
          1. Select Quick Crisis Preset
        </p>
        <div
          role="group"
          aria-label="Quick crisis presets"
          className="grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {QUICK_CRISIS_PRESETS.map((preset) => {
            const isSelected = crisisText.trim() === preset;
            return (
              <button
                key={preset}
                type="button"
                disabled={isGenerating}
                aria-pressed={isSelected}
                onClick={() => handleSelectPreset(preset)}
                className={`flex min-h-10 items-center justify-center rounded-md border px-3 py-2 text-center text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400 disabled:opacity-50 ${
                  isSelected
                    ? 'border-red-500/75 bg-red-500/20 text-red-100'
                    : 'border-slate-700/90 bg-[#121927] text-slate-200 hover:border-red-500/45 hover:bg-[#191521]'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Crisis Input */}
      <div className="space-y-1.5">
        <label
          htmlFor={compact ? 'crisis-input-modal' : 'crisis-input-page'}
          className="block text-xs font-semibold text-slate-200"
        >
          2. Or Describe Your Exact Emergency
        </label>
        <input
          id={compact ? 'crisis-input-modal' : 'crisis-input-page'}
          type="text"
          disabled={isGenerating}
          value={crisisText}
          onChange={(e) => {
            setCrisisText(e.target.value);
            if (validationError) setValidationError(null);
            if (errorMessage) onClearError?.();
          }}
          placeholder="e.g., Database deploy failed and pitch is in 90 minutes"
          className="h-10 w-full rounded-md border border-slate-700/90 bg-[#0B101B] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400 disabled:opacity-60"
        />
        {validationError && (
          <p
            role="alert"
            className="flex items-center gap-1.5 text-xs text-red-300"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
            <span>{validationError}</span>
          </p>
        )}
      </div>

      {/* Tactical Staged Loading Panel */}
      {isGenerating && (
        <div
          data-testid="pivot-loading-panel"
          role="status"
          aria-live="polite"
          className="rounded-md border border-red-500/45 bg-[#190E15] p-4"
        >
          <div className="flex items-center justify-between gap-2 border-b border-red-500/20 pb-2.5">
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-red-400" aria-hidden="true" />
              <span className="text-xs font-semibold text-red-200">
                Building Survival Pivot Plan
              </span>
            </div>
            <span className="font-mono text-[11px] font-semibold text-red-300 tabular-nums">
              STEP 0{stageIdx + 1}/0{PIVOT_LOADING_STAGES.length}
            </span>
          </div>
          <ol className="mt-3 space-y-2">
            {PIVOT_LOADING_STAGES.map((stage, idx) => {
              const done = idx < stageIdx;
              const current = idx === stageIdx;
              return (
                <li key={stage} className="flex items-center gap-2 text-xs">
                  <span
                    className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border font-mono text-[10px] ${
                      done
                        ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                        : current
                          ? 'border-red-400/70 bg-red-500/15 text-red-200'
                          : 'border-slate-800 bg-[#0E121B] text-slate-600'
                    }`}
                  >
                    {done ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : idx + 1}
                  </span>
                  <span
                    className={
                      done
                        ? 'text-emerald-300/85'
                        : current
                          ? 'font-medium text-slate-100'
                          : 'text-slate-500'
                    }
                  >
                    {stage}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Graceful Error Recovery Panel */}
      {!isGenerating && errorMessage && (
        <div
          data-testid="pivot-error-panel"
          role="alert"
          className="rounded-md border border-amber-500/55 bg-[#1B150E] p-4"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-200">
                Live Survival Pivot Unavailable
              </p>
              <p className="text-xs leading-relaxed text-slate-200">{errorMessage}</p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-amber-500/20 pt-3">
            <button
              type="button"
              onClick={handleLiveSubmit}
              className="inline-flex h-8 items-center gap-1.5 rounded border border-red-500/60 bg-red-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-red-500"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry Pivot</span>
            </button>
            <button
              type="button"
              onClick={handleInstantPreview}
              className="inline-flex h-8 items-center gap-1.5 rounded border border-amber-500/50 bg-amber-500/15 px-3 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Instant Fallback Pivot</span>
            </button>
          </div>
        </div>
      )}

      {/* Two Clear Activation Paths */}
      <div className="flex flex-col gap-2.5 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={handleLiveSubmit}
          disabled={isGenerating}
          aria-busy={isGenerating}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-red-500/75 bg-red-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Generating Survival Pivot...</span>
            </>
          ) : (
            <>
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Generate Live Survival Pivot (1 Gemini Flash Call)</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleInstantPreview}
          disabled={isGenerating}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-amber-500/45 bg-amber-500/10 px-4 text-xs font-semibold text-amber-200 transition-colors hover:border-amber-400/70 hover:bg-amber-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Zap className="h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
          <span>Preview Instant Crisis Pivot (Zero API Calls)</span>
        </button>
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">
        Activating Panic Mode freezes Stretch goals on Scope Triage and shifts Mission Control to high-alert mode for{' '}
        <span className="font-medium text-slate-200">{mission.shortLabel}</span>.
      </p>
    </div>
  );
}
