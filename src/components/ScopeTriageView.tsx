import { Ban, CheckCircle2, Lock, Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ComponentType, DragEvent } from 'react';
import type { DemoMission, ScopeBucket, ScopeItem, ShipReadiness } from '../types/mission';
import { AddScopeItemForm } from './AddScopeItemForm';
import { ScopeCard } from './ScopeCard';

interface ScopeTriageViewProps {
  mission: DemoMission;
  readiness: ShipReadiness;
  pendingTrapPromptId: string | null;
  isPanicModeActive: boolean;
  onToggleDone: (itemId: string) => void;
  onMoveItem: (itemId: string, targetBucket: ScopeBucket) => void;
  onUpdateItem: (
    itemId: string,
    updates: { title: string; description?: string; trapReason?: string },
  ) => void;
  onAddItem: (input: {
    bucket: ScopeBucket;
    title: string;
    description?: string;
    ownerName?: string;
    estimatedHours?: string;
    trapReason?: string;
  }) => void;
  onDeleteItem: (itemId: string) => void;
  onDismissTrapPrompt: () => void;
}

interface ColumnConfig {
  bucket: ScopeBucket;
  title: string;
  subtitle: string;
  icon: ComponentType<{ className?: string }>;
  iconClass: string;
  titleClass: string;
  badgeClass: string;
  borderClass: string;
  headerBorderClass: string;
  dropRingClass: string;
  dropBannerClass: string;
  emptyText: string;
}

const COLUMNS: ColumnConfig[] = [
  {
    bucket: 'locked',
    title: 'Locked MVP (Must-Ship)',
    subtitle: 'Required to pass judging',
    icon: CheckCircle2,
    iconClass: 'text-emerald-400',
    titleClass: 'text-emerald-300',
    badgeClass: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
    borderClass: 'border-slate-800/90',
    headerBorderClass: 'border-slate-800/90',
    dropRingClass: 'ring-2 ring-emerald-500/75 border-emerald-500/60 bg-emerald-950/15',
    dropBannerClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
    emptyText: 'No Locked MVP items yet — add a must-ship feature or drag one here.',
  },
  {
    bucket: 'stretch',
    title: 'Stretch (Only if Early)',
    subtitle: 'Touch only after MVP works',
    icon: Sparkles,
    iconClass: 'text-amber-400',
    titleClass: 'text-amber-300',
    badgeClass: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
    borderClass: 'border-slate-800/90',
    headerBorderClass: 'border-slate-800/90',
    dropRingClass: 'ring-2 ring-amber-500/75 border-amber-500/60 bg-amber-950/15',
    dropBannerClass: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
    emptyText: 'No Stretch items queued — park nice-to-have ideas here.',
  },
  {
    bucket: 'kill',
    title: 'Kill-List (Cut Immediately)',
    subtitle: 'Time traps eliminated upfront',
    icon: Ban,
    iconClass: 'text-red-400',
    titleClass: 'text-red-300',
    badgeClass: 'border-red-500/35 bg-red-500/10 text-red-300',
    borderClass: 'border-red-900/50',
    headerBorderClass: 'border-red-900/40',
    dropRingClass: 'ring-2 ring-red-500/75 border-red-500/60 bg-red-950/20',
    dropBannerClass: 'border-red-500/40 bg-red-500/10 text-red-200',
    emptyText: 'No features cut yet — drop risky time traps here to protect the clock.',
  },
];

export function ScopeTriageView({
  mission,
  readiness,
  pendingTrapPromptId,
  isPanicModeActive,
  onToggleDone,
  onMoveItem,
  onUpdateItem,
  onAddItem,
  onDeleteItem,
  onDismissTrapPrompt,
}: ScopeTriageViewProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverBucket, setDragOverBucket] = useState<ScopeBucket | null>(null);
  const [addFormNonces, setAddFormNonces] = useState<Record<ScopeBucket, number>>({
    locked: 0,
    stretch: 0,
    kill: 0,
  });

  const triggerColumnAddForm = (bucket: ScopeBucket) => {
    setAddFormNonces((prev) => ({
      ...prev,
      [bucket]: prev[bucket] + 1,
    }));
  };

  const itemsByBucket: Record<ScopeBucket, ScopeItem[]> = {
    locked: mission.scopeItems.filter((item) => item.bucket === 'locked'),
    stretch: mission.scopeItems.filter((item) => item.bucket === 'stretch'),
    kill: mission.scopeItems.filter((item) => item.bucket === 'kill'),
  };

  const draggingItem = draggingId
    ? mission.scopeItems.find((item) => item.id === draggingId) ?? null
    : null;

  const handleDragStart = (e: DragEvent<HTMLLIElement>, itemId: string) => {
    const item = mission.scopeItems.find((i) => i.id === itemId);
    if (isPanicModeActive && item?.bucket === 'stretch') {
      e.preventDefault();
      return;
    }
    setDraggingId(itemId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', itemId);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverBucket(null);
  };

  const handleColumnDragOver = (e: DragEvent<HTMLDivElement>, bucket: ScopeBucket) => {
    if (isPanicModeActive && bucket === 'stretch') {
      return;
    }
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverBucket !== bucket) {
      setDragOverBucket(bucket);
    }
  };

  const handleColumnDragLeave = (e: DragEvent<HTMLDivElement>, bucket: ScopeBucket) => {
    const related = e.relatedTarget as Node | null;
    if (related && e.currentTarget.contains(related)) {
      return;
    }
    if (dragOverBucket === bucket) {
      setDragOverBucket(null);
    }
  };

  const handleColumnDrop = (e: DragEvent<HTMLDivElement>, targetBucket: ScopeBucket) => {
    if (isPanicModeActive && targetBucket === 'stretch') {
      setDraggingId(null);
      setDragOverBucket(null);
      return;
    }
    e.preventDefault();
    const droppedId = draggingId || e.dataTransfer.getData('text/plain');
    setDraggingId(null);
    setDragOverBucket(null);
    if (droppedId) {
      onMoveItem(droppedId, targetBucket);
    }
  };

  const getColumnBadgeText = (bucket: ScopeBucket): string => {
    const count = itemsByBucket[bucket].length;
    if (bucket === 'locked') {
      return `${readiness.doneCount}/${count} DONE`;
    }
    if (bucket === 'stretch') {
      return `${count} ${count === 1 ? 'ITEM' : 'ITEMS'}`;
    }
    return `${count} CUT`;
  };

  return (
    <section
      id="panel-scope"
      role="tabpanel"
      aria-labelledby="tab-scope"
      className="space-y-6"
    >
      {/* Mission Context Header Strip */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 lg:flex-row lg:items-end">
        <div className="max-w-3xl space-y-1.5">
          <p className="text-xs font-medium text-slate-400">
            {mission.eventFormat} · {mission.roster.length}-Person Roster · Drag cards or use
            quick-move controls
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl [text-wrap:balance]">
            {mission.title}
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">{mission.problemSummary}</p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-800/70 pt-3 text-xs lg:border-t-0 lg:pt-0">
          <div>
            <span className="text-slate-400">Locked MVP </span>
            <span className="font-mono font-semibold text-emerald-400 tabular-nums">
              {readiness.doneCount}/{readiness.totalCount} done
            </span>
          </div>
          <span className="hidden text-slate-700 sm:inline" aria-hidden="true">
            ·
          </span>
          <div>
            <span className="text-slate-400">Stretch </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                isPanicModeActive ? 'text-red-300' : 'text-amber-400'
              }`}
            >
              {isPanicModeActive
                ? `${itemsByBucket.stretch.length} frozen`
                : `${itemsByBucket.stretch.length} gated`}
            </span>
          </div>
          <span className="hidden text-slate-700 sm:inline" aria-hidden="true">
            ·
          </span>
          <div>
            <span className="text-slate-400">Kill-List </span>
            <span className="font-mono font-semibold text-red-400 tabular-nums">
              {itemsByBucket.kill.length} cut
            </span>
          </div>
        </div>
      </div>

      {/* 3-Column Interactive Scope Triage Board */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-start">
        {COLUMNS.map((col) => {
          const Icon = col.icon;
          const items = itemsByBucket[col.bucket];
          const isColumnFrozen = isPanicModeActive && col.bucket === 'stretch';
          const isDropTarget =
            !isColumnFrozen &&
            dragOverBucket === col.bucket &&
            draggingItem !== null &&
            draggingItem.bucket !== col.bucket;

          return (
            <div
              key={col.bucket}
              data-testid={`column-${col.bucket}`}
              data-frozen={isColumnFrozen ? 'true' : 'false'}
              onDragOver={(e) => handleColumnDragOver(e, col.bucket)}
              onDragLeave={(e) => handleColumnDragLeave(e, col.bucket)}
              onDrop={(e) => handleColumnDrop(e, col.bucket)}
              className={`rounded-lg border transition-all ${
                isColumnFrozen
                  ? 'border-amber-500/45 bg-[#0D1018]/85'
                  : isDropTarget
                    ? `${col.dropRingClass} bg-[#0D1320]`
                    : `${col.borderClass} bg-[#0D1320]`
              }`}
            >
              {/* Column Header with Live Monospaced Count Badge */}
              <div
                className={`flex items-center justify-between gap-3 border-b px-4 py-3.5 ${
                  isColumnFrozen
                    ? 'border-amber-500/30 bg-[#1A1214]/85 rounded-t-lg'
                    : col.headerBorderClass
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {isColumnFrozen ? (
                    <Lock className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  ) : (
                    <Icon className={`h-4 w-4 shrink-0 ${col.iconClass}`} aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <h2
                      className={`truncate text-sm font-semibold ${
                        isColumnFrozen ? 'text-amber-200/90' : col.titleClass
                      }`}
                    >
                      {col.title}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {isColumnFrozen
                        ? 'Locked until you stand down from Panic Mode'
                        : col.subtitle}
                    </p>
                  </div>
                </div>

                {isColumnFrozen ? (
                  <span
                    data-testid="stretch-frozen-badge"
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-red-500/55 bg-red-500/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-amber-200 whitespace-nowrap"
                  >
                    <Lock className="h-2.5 w-2.5 text-red-400" aria-hidden="true" />
                    <span>FROZEN — PANIC MODE</span>
                  </span>
                ) : (
                  <span
                    data-testid={`badge-${col.bucket}`}
                    className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap ${col.badgeClass}`}
                  >
                    {getColumnBadgeText(col.bucket)}
                  </span>
                )}
              </div>

              {/* Frozen Stretch Lock Banner */}
              {isColumnFrozen && (
                <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200/95">
                  <span>Non-critical features frozen. Ship Locked MVP only.</span>
                  <span
                    data-testid={`badge-${col.bucket}`}
                    className="shrink-0 font-mono text-[11px] font-semibold text-amber-300 tabular-nums"
                  >
                    {getColumnBadgeText(col.bucket)}
                  </span>
                </div>
              )}

              {/* Active Drop Zone Indicator */}
              {isDropTarget && (
                <div
                  className={`mx-4 mt-3 rounded border border-dashed px-3 py-2 text-center text-xs font-medium ${col.dropBannerClass}`}
                >
                  Drop to move into {col.title.split(' (')[0]}
                </div>
              )}

              {/* Cards List or Crisp Empty Placeholder */}
              <ul className="space-y-3 p-4">
                {items.length === 0 ? (
                  <li
                    data-testid={`empty-column-${col.bucket}`}
                    className="flex flex-col items-center gap-3 rounded-md border border-dashed border-slate-700/90 bg-[#0F1522]/60 px-4 py-7 text-center"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-800 bg-[#121927]">
                      <Icon className={`h-4 w-4 opacity-75 ${col.iconClass}`} aria-hidden="true" />
                    </span>
                    <p className="max-w-[240px] text-xs leading-relaxed text-slate-400">
                      {col.emptyText}
                    </p>
                    {!isColumnFrozen && (
                      <button
                        type="button"
                        data-testid={`empty-add-${col.bucket}`}
                        onClick={() => triggerColumnAddForm(col.bucket)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-700 bg-[#121927] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/50 hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>+ Add Item</span>
                      </button>
                    )}
                  </li>
                ) : (
                  items.map((item) => (
                    <ScopeCard
                      key={item.id}
                      item={item}
                      isDragging={draggingId === item.id}
                      needsTrapPrompt={pendingTrapPromptId === item.id}
                      isFrozen={isColumnFrozen}
                      isStretchFrozen={isPanicModeActive}
                      onToggleDone={onToggleDone}
                      onMove={onMoveItem}
                      onUpdate={onUpdateItem}
                      onDelete={onDeleteItem}
                      onDismissTrapPrompt={onDismissTrapPrompt}
                      onDragStart={handleDragStart}
                      onDragEnd={handleDragEnd}
                    />
                  ))
                )}
              </ul>

              {/* Inline Add Item Composer (Locked for Stretch during Panic Mode) */}
              {isColumnFrozen ? (
                <div className="flex items-center justify-center gap-1.5 border-t border-amber-500/20 px-4 py-3 text-xs text-slate-500">
                  <Lock className="h-3.5 w-3.5 text-amber-400/70" aria-hidden="true" />
                  <span>Adding Stretch items disabled during Panic Mode</span>
                </div>
              ) : (
                <AddScopeItemForm
                  bucket={col.bucket}
                  openRequestNonce={addFormNonces[col.bucket]}
                  onAdd={onAddItem}
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
