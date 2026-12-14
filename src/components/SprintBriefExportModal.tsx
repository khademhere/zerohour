import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  FileText,
  MessageSquare,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  DemoMission,
  MissionPanicState,
  ShipReadiness,
} from '../types/mission';
import {
  compileSprintBriefMarkdown,
  compileSprintBriefPlainText,
  getExportFilename,
  triggerTextFileDownload,
  type BriefFormatStyle,
} from '../utils/briefExporter';
import { formatSecondsHMS } from '../utils/timerLogic';

interface SprintBriefExportModalProps {
  isOpen: boolean;
  mission: DemoMission;
  readiness: ShipReadiness;
  remainingSeconds: number;
  panicState: MissionPanicState;
  onClose: () => void;
}

export function SprintBriefExportModal({
  isOpen,
  mission,
  readiness,
  remainingSeconds,
  panicState,
  onClose,
}: SprintBriefExportModalProps) {
  const [formatStyle, setFormatStyle] = useState<BriefFormatStyle>('markdown');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'fallback'>('idle');
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const previewRef = useRef<HTMLTextAreaElement | null>(null);

  const isPanicActive = panicState.isActive && panicState.pivotPlan !== null;

  const compiledPreview = useMemo(
    () =>
      compileSprintBriefMarkdown({
        mission,
        readiness,
        remainingSeconds,
        panicState,
        format: formatStyle,
      }),
    [mission, readiness, remainingSeconds, panicState, formatStyle],
  );

  const standardMarkdown = useMemo(
    () =>
      compileSprintBriefMarkdown({
        mission,
        readiness,
        remainingSeconds,
        panicState,
        format: 'markdown',
      }),
    [mission, readiness, remainingSeconds, panicState],
  );

  const plainText = useMemo(
    () =>
      compileSprintBriefPlainText({
        mission,
        readiness,
        remainingSeconds,
        panicState,
      }),
    [mission, readiness, remainingSeconds, panicState],
  );

  const lineCount = useMemo(
    () => compiledPreview.trim().split('\n').length,
    [compiledPreview],
  );

  useEffect(() => {
    if (!isOpen) {
      setCopyStatus('idle');
      setDownloadFeedback(null);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (copyStatus !== 'copied') return;
    const timer = window.setTimeout(() => setCopyStatus('idle'), 2600);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  useEffect(() => {
    if (!downloadFeedback) return;
    const timer = window.setTimeout(() => setDownloadFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [downloadFeedback]);

  if (!isOpen) return null;

  const handleCopyBrief = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(compiledPreview);
        setCopyStatus('copied');
        return;
      }
    } catch {
      // Fall through to selection fallback below
    }

    if (previewRef.current) {
      previewRef.current.focus();
      previewRef.current.select();
      try {
        const succeeded = document.execCommand('copy');
        setCopyStatus(succeeded ? 'copied' : 'fallback');
        return;
      } catch {
        setCopyStatus('fallback');
        return;
      }
    }
    setCopyStatus('fallback');
  };

  const handleDownloadMd = () => {
    const filename = getExportFilename(mission.title, 'md');
    triggerTextFileDownload(filename, standardMarkdown, 'text/markdown;charset=utf-8');
    setDownloadFeedback(`Downloaded ${filename}`);
  };

  const handleDownloadTxt = () => {
    const filename = getExportFilename(mission.title, 'txt');
    triggerTextFileDownload(filename, plainText, 'text/plain;charset=utf-8');
    setDownloadFeedback(`Downloaded ${filename}`);
  };

  return (
    <div
      data-testid="sprint-brief-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sprint-brief-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-slate-700/90 bg-[#0D1320] shadow-2xl shadow-black/75">
        {/* Modal Header */}
        <div
          className={`flex items-start justify-between gap-3 border-b px-4 py-3.5 sm:px-5 sm:py-4 ${
            isPanicActive
              ? 'border-red-500/40 bg-[#1B0D14]'
              : 'border-slate-800 bg-[#0F1522]'
          }`}
        >
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                Quick Export · Zero AI Calls
              </span>
              {isPanicActive && (
                <span
                  data-testid="export-panic-pill"
                  className="inline-flex items-center gap-1 rounded border border-red-500/55 bg-red-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-red-200"
                >
                  <AlertTriangle className="h-3 w-3 text-amber-300" aria-hidden="true" />
                  <span>PANIC PIVOT PINNED</span>
                </span>
              )}
            </div>
            <h2
              id="sprint-brief-modal-title"
              className="truncate text-base font-semibold text-slate-50 sm:text-lg"
            >
              Sprint Brief — {mission.title}
            </h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-slate-400 tabular-nums">
              <span>{mission.isCustom ? 'Custom AI Mission' : 'Preloaded Demo'}</span>
              <span aria-hidden="true">·</span>
              <span>Clock {formatSecondsHMS(remainingSeconds)}</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-300">
                Readiness {readiness.percentage}% ({readiness.doneCount}/{readiness.totalCount} MVP)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sprint Brief Export"
            data-testid="close-export-modal-button"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-[#121927] text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Format Switcher & Preview Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-[#0B101B] px-4 py-2.5 sm:px-5">
          <div
            role="group"
            aria-label="Brief formatting style"
            className="inline-flex rounded-md border border-slate-800 bg-[#0F1522] p-0.5"
          >
            <button
              type="button"
              data-testid="format-markdown-button"
              aria-pressed={formatStyle === 'markdown'}
              onClick={() => {
                setFormatStyle('markdown');
                setCopyStatus('idle');
              }}
              className={`inline-flex min-h-7 items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                formatStyle === 'markdown'
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Markdown</span>
              <span className="hidden sm:inline">Markdown (Discord / Notes)</span>
            </button>
            <button
              type="button"
              data-testid="format-chat-button"
              aria-pressed={formatStyle === 'chat'}
              onClick={() => {
                setFormatStyle('chat');
                setCopyStatus('idle');
              }}
              className={`inline-flex min-h-7 items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                formatStyle === 'chat'
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Chat Compact</span>
              <span className="hidden sm:inline">Chat Compact (WhatsApp / Messenger)</span>
            </button>
          </div>

          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {lineCount} lines · {compiledPreview.length.toLocaleString()} chars
          </span>
        </div>

        {/* Live Scrollable Monospaced Preview */}
        <div className="min-h-0 flex-1 overflow-hidden p-4 sm:p-5">
          <label htmlFor="sprint-brief-preview" className="sr-only">
            Live compiled Sprint Brief preview
          </label>
          <textarea
            ref={previewRef}
            id="sprint-brief-preview"
            data-testid="brief-preview-content"
            readOnly
            value={compiledPreview}
            aria-label="Compiled Sprint Brief preview"
            className="h-[46vh] max-h-[420px] min-h-[220px] w-full resize-none rounded-md border border-slate-800 bg-[#090D16] p-3.5 font-mono text-xs leading-relaxed text-slate-200 selection:bg-emerald-500/30 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 sm:p-4"
          />

          {copyStatus === 'fallback' && (
            <p
              role="status"
              className="mt-2 text-xs text-amber-300"
            >
              Clipboard permission is restricted in this frame — the brief is selected above. Press Ctrl+C (or Cmd+C) to copy.
            </p>
          )}
          {downloadFeedback && (
            <p
              role="status"
              data-testid="download-feedback"
              className="mt-2 font-mono text-xs text-emerald-300"
            >
              {downloadFeedback}
            </p>
          )}
        </div>

        {/* Immediate Client-Side Actions Footer */}
        <div className="flex flex-col gap-2.5 border-t border-slate-800/90 bg-[#0F1522] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <button
            type="button"
            data-testid="copy-brief-button"
            onClick={handleCopyBrief}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:min-w-[200px] ${
              copyStatus === 'copied'
                ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                : 'border-emerald-500/70 bg-emerald-600 text-white hover:bg-emerald-500'
            }`}
          >
            {copyStatus === 'copied' ? (
              <>
                <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                <span>Copied to Clipboard ✓</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy as Markdown</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="download-md-button"
              onClick={handleDownloadMd}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-[#121927] px-3.5 text-xs font-semibold text-slate-100 whitespace-nowrap transition-colors hover:border-slate-500 hover:bg-[#192336] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:flex-none"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>Download .md</span>
            </button>

            <button
              type="button"
              data-testid="download-txt-button"
              onClick={handleDownloadTxt}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-[#121927] px-3.5 text-xs font-semibold text-slate-100 whitespace-nowrap transition-colors hover:border-slate-500 hover:bg-[#192336] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:flex-none"
            >
              <FileText className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
