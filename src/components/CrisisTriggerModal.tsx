import { AlertTriangle, X } from 'lucide-react';
import { useEffect } from 'react';
import type { DemoMission } from '../types/mission';
import { CrisisTriggerPanel } from './CrisisTriggerPanel';

interface CrisisTriggerModalProps {
  isOpen: boolean;
  mission: DemoMission;
  initialCrisis?: string;
  isGenerating: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onTriggerLivePivot: (crisisSummary: string) => void;
  onTriggerInstantPreview: (crisisSummary: string) => void;
  onClearError: () => void;
}

export function CrisisTriggerModal({
  isOpen,
  mission,
  initialCrisis,
  isGenerating,
  errorMessage,
  onClose,
  onTriggerLivePivot,
  onTriggerInstantPreview,
  onClearError,
}: CrisisTriggerModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isGenerating) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, isGenerating, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crisis-modal-title"
      data-testid="crisis-trigger-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isGenerating) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-red-500/55 bg-[#0F131E] shadow-2xl shadow-black/70">
        {/* Modal Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-red-500/30 bg-[#1A0D14] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0 space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-red-400">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Emergency Crisis Trigger</span>
            </div>
            <h2
              id="crisis-modal-title"
              className="truncate text-base font-semibold text-slate-50 sm:text-lg"
            >
              Activate ZeroHour Panic Mode — {mission.shortLabel}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            aria-label="Close Emergency Crisis Trigger"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-[#121927] text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-50 disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-4 sm:p-5">
          <CrisisTriggerPanel
            mission={mission}
            initialCrisis={initialCrisis}
            isGenerating={isGenerating}
            errorMessage={errorMessage}
            onTriggerLivePivot={onTriggerLivePivot}
            onTriggerInstantPreview={onTriggerInstantPreview}
            onClearError={onClearError}
            compact
          />
        </div>
      </div>
    </div>
  );
}
