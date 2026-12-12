import {
  AlertCircle,
  AlertTriangle,
  Clock,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { formatSecondsHMS, getTimerUrgency } from '../utils/timerLogic';

interface CountdownControlProps {
  remainingSeconds: number;
  isRunning: boolean;
  durationHours: number;
  compact?: boolean;
  onToggleRunning: () => void;
  onAdjustSeconds: (deltaSeconds: number) => void;
  onSetHours: (hours: number) => void;
  onReset: () => void;
}

export function CountdownControl({
  remainingSeconds,
  isRunning,
  durationHours,
  compact = false,
  onToggleRunning,
  onAdjustSeconds,
  onSetHours,
  onReset,
}: CountdownControlProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoursDraft, setHoursDraft] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const urgency = getTimerUrgency(remainingSeconds);
  const timeText = formatSecondsHMS(remainingSeconds);
  const isZero = remainingSeconds <= 0;

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleOpenToggle = () => {
    if (!isOpen) {
      const currentHours = Math.round((remainingSeconds / 3600) * 100) / 100;
      setHoursDraft(String(currentHours));
      setInputError(null);
    }
    setIsOpen((prev) => !prev);
  };

  const handleApplyHours = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(hoursDraft);
    if (hoursDraft.trim() === '' || !Number.isFinite(parsed) || parsed < 0 || parsed > 99) {
      setInputError('Enter hours between 0 and 99.');
      return;
    }
    onSetHours(parsed);
    setInputError(null);
    setIsOpen(false);
  };

  const containerTone =
    urgency === 'critical'
      ? 'border-red-500/60 bg-red-950/35'
      : urgency === 'caution'
        ? 'border-amber-500/50 bg-amber-950/25'
        : 'border-slate-800 bg-[#0F1522]';

  const clockTextTone =
    urgency === 'critical'
      ? 'text-red-300'
      : urgency === 'caution'
        ? 'text-amber-300'
        : 'text-slate-100';

  const UrgencyIcon =
    urgency === 'critical'
      ? AlertTriangle
      : urgency === 'caution'
        ? AlertCircle
        : Clock;

  const urgencyIconTone =
    urgency === 'critical'
      ? 'text-red-400'
      : urgency === 'caution'
        ? 'text-amber-400'
        : 'text-slate-400';

  return (
    <div ref={containerRef} className="relative shrink-0">
      <div
        data-testid={compact ? 'countdown-control-mobile' : 'countdown-control'}
        data-urgency={urgency}
        className={`flex items-center rounded-md border transition-colors ${containerTone} ${
          compact ? 'h-9 gap-1 px-1.5' : 'h-9 gap-1.5 px-2.5'
        }`}
      >
        <UrgencyIcon
          className={`shrink-0 ${urgencyIconTone} ${compact ? 'h-3 w-3' : 'h-3.5 w-3.5'}`}
          aria-hidden="true"
        />

        <span
          data-testid={compact ? 'countdown-display-mobile' : 'countdown-display'}
          className={`font-mono font-semibold tracking-wider tabular-nums whitespace-nowrap ${clockTextTone} ${
            compact ? 'text-[11px]' : 'text-sm'
          }`}
        >
          {timeText}
        </span>

        {!compact && urgency !== 'normal' && (
          <span
            className={`font-mono text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap ${
              urgency === 'critical' ? 'text-red-400' : 'text-amber-400'
            }`}
          >
            {isZero ? 'TIME UP' : urgency === 'critical' ? 'URGENT' : 'CAUTION'}
          </span>
        )}

        <span className="h-3.5 w-px bg-slate-700/80" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleRunning}
          disabled={isZero && !isRunning}
          aria-label={isRunning ? 'Pause countdown' : 'Resume countdown'}
          title={isRunning ? 'Pause countdown' : 'Resume countdown'}
          className={`inline-flex items-center justify-center rounded text-slate-300 transition-colors hover:bg-slate-800/90 hover:text-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 ${
            compact ? 'h-6 w-6' : 'h-6 w-6'
          }`}
        >
          {isRunning ? (
            <Pause className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Play className="h-3 w-3" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={handleOpenToggle}
          aria-label="Adjust countdown timer"
          aria-expanded={isOpen}
          title="Adjust remaining time"
          className={`inline-flex items-center justify-center rounded text-slate-300 transition-colors hover:bg-slate-800/90 hover:text-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
            isOpen ? 'bg-slate-800 text-slate-50' : ''
          } ${compact ? 'h-6 w-6' : 'h-6 w-6'}`}
        >
          <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>

      {/* Quick Adjust Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Countdown timer controls"
          className="absolute right-0 top-full z-40 mt-2 w-64 rounded-lg border border-slate-700/90 bg-[#0F1522] p-3.5 shadow-xl shadow-black/50"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div>
              <p className="text-xs font-semibold text-slate-100">Mission Clock</p>
              <p className="text-[11px] text-slate-400">
                {isZero
                  ? 'Expired · 00:00:00'
                  : isRunning
                    ? 'Running live'
                    : 'Paused'}
                {' · '}
                {urgency === 'critical'
                  ? 'Critical (<2h)'
                  : urgency === 'caution'
                    ? 'Caution (<4h)'
                    : 'Nominal'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleRunning}
              disabled={isZero && !isRunning}
              className="inline-flex h-7 items-center gap-1 rounded border border-slate-700 bg-[#151E30] px-2 text-[11px] font-medium text-slate-100 transition-colors hover:border-slate-600 disabled:opacity-40"
            >
              {isRunning ? (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Start</span>
                </>
              )}
            </button>
          </div>

          {/* Quick +/- Adjust Buttons */}
          <div className="mt-3 space-y-2">
            <p className="text-[11px] font-medium text-slate-400">Quick adjust</p>
            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => onAdjustSeconds(-3600)}
                className="h-8 rounded border border-slate-700/90 bg-[#121927] font-mono text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-[#192336]"
              >
                -1h
              </button>
              <button
                type="button"
                onClick={() => onAdjustSeconds(-900)}
                className="h-8 rounded border border-slate-700/90 bg-[#121927] font-mono text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-[#192336]"
              >
                -15m
              </button>
              <button
                type="button"
                onClick={() => onAdjustSeconds(900)}
                className="h-8 rounded border border-slate-700/90 bg-[#121927] font-mono text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-[#192336]"
              >
                +15m
              </button>
              <button
                type="button"
                onClick={() => onAdjustSeconds(3600)}
                className="h-8 rounded border border-slate-700/90 bg-[#121927] font-mono text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-[#192336]"
              >
                +1h
              </button>
            </div>
          </div>

          {/* Direct Remaining Hours Setter */}
          <form onSubmit={handleApplyHours} className="mt-3 space-y-1.5">
            <label
              htmlFor={compact ? 'set-hours-mobile' : 'set-hours-desktop'}
              className="block text-[11px] font-medium text-slate-400"
            >
              Set remaining hours (simulate urgency)
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id={compact ? 'set-hours-mobile' : 'set-hours-desktop'}
                type="number"
                step="0.5"
                min="0"
                max="99"
                value={hoursDraft}
                onChange={(e) => {
                  setHoursDraft(e.target.value);
                  if (inputError) setInputError(null);
                }}
                placeholder="e.g. 3.5"
                className="h-8 w-full rounded border border-slate-700 bg-[#0B101B] px-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
              />
              <button
                type="submit"
                className="h-8 shrink-0 rounded border border-emerald-500/60 bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                Set
              </button>
            </div>
            {inputError && <p className="text-[11px] text-red-400">{inputError}</p>}
          </form>

          {/* Reset to Mission Duration */}
          <div className="mt-3 border-t border-slate-800 pt-2.5">
            <button
              type="button"
              onClick={() => {
                onReset();
                setIsOpen(false);
              }}
              className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded border border-slate-700/90 bg-[#121927] px-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset to {durationHours}h</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
