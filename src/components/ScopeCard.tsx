import {
  AlertTriangle,
  ArrowRight,
  Check,
  GripVertical,
  Lock,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DragEvent, FormEvent } from 'react';
import type { ScopeBucket, ScopeItem } from '../types/mission';
import { DEFAULT_KILL_TRAP_REASON } from '../utils/scopeOperations';

interface ScopeCardProps {
  item: ScopeItem;
  isDragging: boolean;
  needsTrapPrompt: boolean;
  isFrozen?: boolean;
  isStretchFrozen?: boolean;
  onToggleDone: (itemId: string) => void;
  onMove: (itemId: string, targetBucket: ScopeBucket) => void;
  onUpdate: (
    itemId: string,
    updates: { title: string; description?: string; trapReason?: string },
  ) => void;
  onDelete: (itemId: string) => void;
  onDismissTrapPrompt: () => void;
  onDragStart: (e: DragEvent<HTMLLIElement>, itemId: string) => void;
  onDragEnd: () => void;
}

const MOVE_TARGETS: Record<
  ScopeBucket,
  Array<{ bucket: ScopeBucket; label: string; hoverClass: string }>
> = {
  locked: [
    {
      bucket: 'stretch',
      label: 'Stretch',
      hoverClass: 'hover:border-amber-500/50 hover:text-amber-300',
    },
    {
      bucket: 'kill',
      label: 'Kill-List',
      hoverClass: 'hover:border-red-500/50 hover:text-red-300',
    },
  ],
  stretch: [
    {
      bucket: 'locked',
      label: 'MVP',
      hoverClass: 'hover:border-emerald-500/50 hover:text-emerald-300',
    },
    {
      bucket: 'kill',
      label: 'Kill-List',
      hoverClass: 'hover:border-red-500/50 hover:text-red-300',
    },
  ],
  kill: [
    {
      bucket: 'locked',
      label: 'MVP',
      hoverClass: 'hover:border-emerald-500/50 hover:text-emerald-300',
    },
    {
      bucket: 'stretch',
      label: 'Stretch',
      hoverClass: 'hover:border-amber-500/50 hover:text-amber-300',
    },
  ],
};

export function ScopeCard({
  item,
  isDragging,
  needsTrapPrompt,
  isFrozen = false,
  isStretchFrozen = false,
  onToggleDone,
  onMove,
  onUpdate,
  onDelete,
  onDismissTrapPrompt,
  onDragStart,
  onDragEnd,
}: ScopeCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDescription, setEditDescription] = useState(item.description);
  const [editTrapReason, setEditTrapReason] = useState(item.trapReason ?? '');
  const [editError, setEditError] = useState<string | null>(null);

  const [quickTrapDraft, setQuickTrapDraft] = useState('');
  const quickTrapInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (needsTrapPrompt && item.bucket === 'kill') {
      setQuickTrapDraft('');
      quickTrapInputRef.current?.focus();
    }
  }, [needsTrapPrompt, item.bucket]);

  useEffect(() => {
    if (isFrozen && isEditing) {
      setIsEditing(false);
    }
  }, [isFrozen, isEditing]);

  const isKill = item.bucket === 'kill';
  const isLocked = item.bucket === 'locked';
  const isDone = !isKill && Boolean(item.done);

  const startEdit = () => {
    setEditTitle(item.title);
    setEditDescription(item.description);
    setEditTrapReason(item.trapReason ?? '');
    setEditError(null);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditError(null);
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      setEditError('Title cannot be empty.');
      return;
    }
    onUpdate(item.id, {
      title: editTitle,
      description: editDescription,
      ...(isKill ? { trapReason: editTrapReason } : {}),
    });
    setIsEditing(false);
    setEditError(null);
    if (needsTrapPrompt) {
      onDismissTrapPrompt();
    }
  };

  const handleSaveQuickTrap = (e: FormEvent) => {
    e.preventDefault();
    onUpdate(item.id, {
      title: item.title,
      trapReason: quickTrapDraft.trim() || DEFAULT_KILL_TRAP_REASON,
    });
    onDismissTrapPrompt();
  };

  const cardSurfaceClass = isFrozen
    ? 'border-amber-500/20 bg-[#10131C]/80 opacity-60'
    : isKill
      ? 'border-red-900/50 bg-[#141722]'
      : isDone && isLocked
        ? 'border-emerald-500/35 bg-[#0F1B24]'
        : isDone
          ? 'border-emerald-500/25 bg-[#101824]'
          : 'border-slate-800 bg-[#121927] hover:border-slate-700/90';

  if (isEditing && !isFrozen) {
    return (
      <li className="rounded-md border border-slate-600 bg-[#141D2E] p-3.5">
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <div>
            <label
              htmlFor={`edit-title-${item.id}`}
              className="block text-[11px] font-medium text-slate-300"
            >
              Feature title
            </label>
            <input
              id={`edit-title-${item.id}`}
              type="text"
              value={editTitle}
              onChange={(e) => {
                setEditTitle(e.target.value);
                if (editError) setEditError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') cancelEdit();
              }}
              autoFocus
              className="mt-1 h-9 w-full rounded border border-slate-700 bg-[#0B101B] px-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
            />
            {editError && <p className="mt-1 text-xs text-red-400">{editError}</p>}
          </div>

          <div>
            <label
              htmlFor={`edit-desc-${item.id}`}
              className="block text-[11px] font-medium text-slate-400"
            >
              Short note (optional)
            </label>
            <textarea
              id={`edit-desc-${item.id}`}
              rows={2}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') cancelEdit();
              }}
              className="mt-1 w-full rounded border border-slate-700 bg-[#0B101B] px-2.5 py-1.5 text-xs leading-relaxed text-slate-200 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
            />
          </div>

          {isKill && (
            <div>
              <label
                htmlFor={`edit-trap-${item.id}`}
                className="block text-[11px] font-medium text-red-300"
              >
                Why This Traps Teams
              </label>
              <input
                id={`edit-trap-${item.id}`}
                type="text"
                value={editTrapReason}
                placeholder={DEFAULT_KILL_TRAP_REASON}
                onChange={(e) => setEditTrapReason(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') cancelEdit();
                }}
                className="mt-1 h-9 w-full rounded border border-red-500/40 bg-[#0B101B] px-2.5 text-xs text-red-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={cancelEdit}
              className="inline-flex h-8 items-center gap-1 rounded border border-slate-700 bg-[#0F1522] px-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              className="inline-flex h-8 items-center gap-1 rounded border border-emerald-500/60 bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      data-testid={`scope-card-${item.id}`}
      data-frozen={isFrozen ? 'true' : 'false'}
      draggable={!needsTrapPrompt && !isFrozen}
      onDragStart={(e) => {
        if (isFrozen) {
          e.preventDefault();
          return;
        }
        onDragStart(e, item.id);
      }}
      onDragEnd={onDragEnd}
      className={`group rounded-md border p-3.5 transition-all ${cardSurfaceClass} ${
        isDragging ? 'opacity-45 ring-1 ring-slate-500' : ''
      }`}
    >
      {/* Top Row: Drag handle + Checkbox/Status + Estimate & Edit/Delete */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {isFrozen ? (
            <span
              className="text-amber-400/75"
              title="Frozen during Panic Mode"
              aria-hidden="true"
            >
              <Lock className="h-3.5 w-3.5" />
            </span>
          ) : (
            <span
              className="cursor-grab text-slate-600 transition-colors group-hover:text-slate-400 active:cursor-grabbing"
              title="Drag to move between columns"
              aria-hidden="true"
            >
              <GripVertical className="h-3.5 w-3.5" />
            </span>
          )}

          {!isKill ? (
            <button
              type="button"
              role="checkbox"
              aria-checked={isDone}
              disabled={isFrozen}
              aria-label={`Mark "${item.title}" as ${isDone ? 'incomplete' : 'complete'}`}
              title={isFrozen ? 'Frozen during Panic Mode — focus on Locked MVP' : undefined}
              onClick={() => {
                if (!isFrozen) onToggleDone(item.id);
              }}
              className="inline-flex items-center gap-2 rounded py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed"
            >
              <span
                className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                  isDone
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                    : isFrozen
                      ? 'border-slate-700 bg-[#0B101B] text-transparent'
                      : 'border-slate-600 bg-[#0B101B] text-transparent hover:border-slate-400'
                }`}
              >
                <Check className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />
              </span>
              <span
                className={
                  isFrozen
                    ? 'text-amber-300/80'
                    : isDone
                      ? 'text-emerald-400'
                      : isLocked
                        ? 'text-slate-400'
                        : 'text-amber-400'
                }
              >
                {isFrozen ? 'Frozen' : isDone ? 'Done' : isLocked ? 'To Ship' : 'Stretch'}
              </span>
            </button>
          ) : (
            <span className="text-xs font-medium text-red-400">Cut from Scope</span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <span
            className={`mr-1 font-mono text-[11px] tabular-nums ${
              isKill ? 'text-red-300/90' : 'text-slate-400'
            }`}
          >
            {item.estimatedHours}
          </span>
          <button
            type="button"
            disabled={isFrozen}
            onClick={startEdit}
            aria-label={`Edit "${item.title}"`}
            title={isFrozen ? 'Frozen during Panic Mode' : 'Edit item'}
            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slate-400"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={isFrozen}
            onClick={() => {
              if (!isFrozen) onDelete(item.id);
            }}
            aria-label={`Delete "${item.title}"`}
            title={isFrozen ? 'Frozen during Panic Mode' : 'Delete item'}
            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-red-950/60 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slate-400"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Title & Description */}
      <h3
        className={`mt-2 text-sm font-semibold leading-snug transition-colors ${
          isKill
            ? 'text-slate-200 line-through decoration-red-500/60'
            : isDone
              ? 'text-slate-400 line-through decoration-emerald-500/50'
              : isFrozen
                ? 'text-slate-300'
                : 'text-slate-50'
        }`}
      >
        {item.title}
      </h3>

      {item.description && (
        <p
          className={`mt-1.5 text-xs leading-relaxed ${
            isDone || isFrozen ? 'text-slate-500' : 'text-slate-400'
          }`}
        >
          {item.description}
        </p>
      )}

      {/* Stretch Gate Note */}
      {item.bucket === 'stretch' && item.stretchGate && (
        <p className="mt-2.5 rounded border border-amber-500/20 bg-amber-500/5 px-2.5 py-1.5 text-xs leading-relaxed text-amber-200/90">
          {item.stretchGate}
        </p>
      )}

      {/* Kill-List Trap Warning Block */}
      {isKill && (
        <div className="mt-3 rounded border border-red-500/30 bg-red-950/35 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-red-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
            <span>Why This Traps Teams</span>
          </div>

          {needsTrapPrompt ? (
            <form onSubmit={handleSaveQuickTrap} className="mt-2 space-y-2">
              <label htmlFor={`quick-trap-${item.id}`} className="sr-only">
                Why this traps teams
              </label>
              <input
                ref={quickTrapInputRef}
                id={`quick-trap-${item.id}`}
                type="text"
                value={quickTrapDraft}
                onChange={(e) => setQuickTrapDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') onDismissTrapPrompt();
                }}
                placeholder={DEFAULT_KILL_TRAP_REASON}
                className="h-8 w-full rounded border border-red-500/40 bg-[#0B101B] px-2 text-xs text-red-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400"
              />
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={onDismissTrapPrompt}
                  className="h-7 rounded border border-slate-700 bg-[#0F1522] px-2 text-[11px] font-medium text-slate-300 hover:border-slate-600 hover:text-slate-100"
                >
                  Keep Default
                </button>
                <button
                  type="submit"
                  className="h-7 rounded border border-red-500/60 bg-red-600 px-2.5 text-[11px] font-semibold text-white hover:bg-red-500"
                >
                  Save Reason
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-red-100/90">
              {item.trapReason || DEFAULT_KILL_TRAP_REASON}
            </p>
          )}
        </div>
      )}

      {/* Footer: Owner + One-Click Quick-Move Buttons */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
        <span className="text-xs text-slate-400">
          {isKill ? (
            <span className="text-slate-500">Restore to:</span>
          ) : (
            <>
              Owner: <span className="font-medium text-slate-200">{item.ownerName}</span>
            </>
          )}
        </span>

        <div className="flex items-center gap-1.5">
          {MOVE_TARGETS[item.bucket].map((target) => {
            const isTargetDisabled =
              isFrozen || (isStretchFrozen && target.bucket === 'stretch');
            return (
              <button
                key={target.bucket}
                type="button"
                disabled={isTargetDisabled}
                onClick={() => {
                  if (!isTargetDisabled) onMove(item.id, target.bucket);
                }}
                aria-label={`Move "${item.title}" to ${target.label}`}
                title={
                  isTargetDisabled
                    ? 'Stretch column is frozen in Panic Mode'
                    : `Move to ${target.label}`
                }
                className={`inline-flex h-7 items-center gap-1 rounded border border-slate-700/90 bg-[#0D1320] px-2 text-[11px] font-medium text-slate-300 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-slate-700/90 disabled:hover:text-slate-300 ${
                  isTargetDisabled ? '' : target.hoverClass
                }`}
              >
                <ArrowRight className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                <span>{target.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </li>
  );
}
