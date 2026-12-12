import { Ban, CheckCircle2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { ComponentType, DragEvent } from 'react';
import type { DemoMission, ScopeBucket, ScopeItem, ShipReadiness } from '../types/mission';
import { AddScopeItemForm } from './AddScopeItemForm';
import { ScopeCard } from './ScopeCard';

interface ScopeTriageViewProps {
  mission: DemoMission;
  readiness: ShipReadiness;
  pendingTrapPromptId: string | null;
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
  onToggleDone,
  onMoveItem,
  onUpdateItem,
  onAddItem,
  onDeleteItem,
  onDismissTrapPrompt,
}: ScopeTriageViewProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverBucket, setDragOverBucket] = useState<ScopeBucket | null>(null);

  const itemsByBucket: Record<ScopeBucket, ScopeItem[]> = {
    locked: mission.scopeItems.filter((item) => item.bucket === 'locked'),
    stretch: mission.scopeItems.filter((item) => item.bucket === 'stretch'),
    kill: mission.scopeItems.filter((item) => item.bucket === 'kill'),
  };

  const draggingItem = draggingId
    ? mission.scopeItems.find((item) => item.id === draggingId) ?? null
    : null;

  const handleDragStart = (e: DragEvent<HTMLLIElement>, itemId: string) => {
    setDraggingId(itemId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', itemId);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverBucket(null);
  };

  const handleColumnDragOver = (e: DragEvent<HTMLDivElement>, bucket: ScopeBucket) => {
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
            <span className="font-mono font-semibold text-amber-400 tabular-nums">
              {itemsByBucket.stretch.length} gated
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
          const isDropTarget =
            dragOverBucket === col.bucket &&
            draggingItem !== null &&
            draggingItem.bucket !== col.bucket;

          return (
            <div
              key={col.bucket}
              data-testid={`column-${col.bucket}`}
              onDragOver={(e) => handleColumnDragOver(e, col.bucket)}
              onDragLeave={(e) => handleColumnDragLeave(e, col.bucket)}
              onDrop={(e) => handleColumnDrop(e, col.bucket)}
              className={`rounded-lg border bg-[#0D1320] transition-all ${
                isDropTarget ? col.dropRingClass : col.borderClass
              }`}
            >
              {/* Column Header with Live Monospaced Count Badge */}
              <div
                className={`flex items-center justify-between gap-3 border-b px-4 py-3.5 ${col.headerBorderClass}`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Icon className={`h-4 w-4 shrink-0 ${col.iconClass}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <h2 className={`truncate text-sm font-semibold ${col.titleClass}`}>
                      {col.title}
                    </h2>
                    <p className="text-xs text-slate-400">{col.subtitle}</p>
                  </div>
                </div>
                <span
                  data-testid={`badge-${col.bucket}`}
                  className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap ${col.badgeClass}`}
                >
                  {getColumnBadgeText(col.bucket)}
                </span>
              </div>

              {/* Active Drop Zone Indicator */}
              {isDropTarget && (
                <div
                  className={`mx-4 mt-3 rounded border border-dashed px-3 py-2 text-center text-xs font-medium ${col.dropBannerClass}`}
                >
                  Drop to move into {col.title.split(' (')[0]}
                </div>
              )}

              {/* Cards List or Empty State */}
              <ul className="space-y-3 p-4">
                {items.length === 0 ? (
                  <li className="rounded-md border border-dashed border-slate-800 bg-[#0F1522]/40 px-4 py-6 text-center text-xs leading-relaxed text-slate-500">
                    {col.emptyText}
                  </li>
                ) : (
                  items.map((item) => (
                    <ScopeCard
                      key={item.id}
                      item={item}
                      isDragging={draggingId === item.id}
                      needsTrapPrompt={pendingTrapPromptId === item.id}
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

              {/* Inline Add Item Composer */}
              <AddScopeItemForm bucket={col.bucket} onAdd={onAddItem} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
