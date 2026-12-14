import { AlertTriangle, RotateCcw, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import type { DemoMission } from '../types/mission';

interface ResetDataModalProps {
  isOpen: boolean;
  activeMission: DemoMission;
  customMissionCount: number;
  onClose: () => void;
  onResetActiveDemo: () => void;
  onClearAllData: () => void;
}

export function ResetDataModal({
  isOpen,
  activeMission,
  customMissionCount,
  onClose,
  onResetActiveDemo,
  onClearAllData,
}: ResetDataModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isCustomActive = Boolean(activeMission.isCustom);

  return (
    <div
      data-testid="reset-data-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-data-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-slate-700/90 bg-[#0D1320] shadow-2xl shadow-black/75">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 bg-[#0F1522] px-5 py-4">
          <div className="space-y-1">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              Mission Control · Reset Utility
            </span>
            <h2
              id="reset-data-modal-title"
              className="text-base font-semibold text-slate-50 sm:text-lg"
            >
              Reset Demo or Clear Saved Data
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Reset Utility"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-[#121927] text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 overflow-y-auto p-5">
          {/* Option 1: Reset Active Demo */}
          <div className="rounded-md border border-slate-800 bg-[#111827] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-slate-100">
                  1. Reset Active Demo
                </h3>
                {isCustomActive ? (
                  <p className="text-xs leading-relaxed text-slate-400">
                    You are currently viewing a Custom AI Mission (
                    <span className="font-medium text-slate-200">{activeMission.shortLabel}</span>
                    ). Switch to one of the 3 preloaded demos to reset it individually, or use
                    Clear All Saved Data below.
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-slate-300">
                    Restores{' '}
                    <span className="font-semibold text-slate-100">
                      {activeMission.title}
                    </span>{' '}
                    back to its clean factory defaults — original checkboxes, columns, timeline
                    tasks, full countdown clock, and inactive Panic Mode. Other demos and custom
                    missions stay untouched.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3.5">
              <button
                type="button"
                data-testid="reset-active-demo-button"
                disabled={isCustomActive}
                onClick={onResetActiveDemo}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-amber-500/55 bg-amber-500/15 px-3.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Active Demo</span>
              </button>
            </div>
          </div>

          {/* Option 2: Clear All Saved Data */}
          <div className="rounded-md border border-red-500/35 bg-[#190F15] p-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-red-200">
                  2. Clear All Saved Data
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">
                  Wipes all browser-saved edits, timers, Panic Mode plans, Mission Setup draft
                  {customMissionCount > 0
                    ? `, and ${customMissionCount} saved custom AI ${customMissionCount === 1 ? 'mission' : 'missions'}`
                    : ''}
                  , then loads the default{' '}
                  <span className="font-medium text-slate-100">
                    24h AI Health Companion
                  </span>{' '}
                  demo fresh.
                </p>
              </div>
            </div>

            <div className="mt-3.5">
              <button
                type="button"
                data-testid="clear-all-data-button"
                onClick={onClearAllData}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-red-500/65 bg-red-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 sm:w-auto"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All Saved Data</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-800 bg-[#0F1522] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center rounded border border-slate-700 bg-[#121927] px-3.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
