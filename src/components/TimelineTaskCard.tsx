import { Check, ChevronDown, Trash2 } from 'lucide-react';
import type { PhaseTask, Teammate } from '../types/mission';

interface TimelineTaskCardProps {
  task: PhaseTask;
  roster: Teammate[];
  onToggleDone: () => void;
  onReassign: (newTeammateId: string) => void;
  onDelete: () => void;
}

export function TimelineTaskCard({
  task,
  roster,
  onToggleDone,
  onReassign,
  onDelete,
}: TimelineTaskCardProps) {
  const teammate = roster.find((member) => member.id === task.teammateId);
  const isDone = Boolean(task.done);

  return (
    <div
      data-testid={`timeline-task-${task.id}`}
      className={`flex flex-col justify-between rounded-md border p-3.5 transition-colors ${
        isDone
          ? 'border-emerald-500/35 bg-[#0F1B24]'
          : 'border-slate-800 bg-[#121927] hover:border-slate-700/90'
      }`}
    >
      <div>
        {/* Top Row: Checkbox + Hours + Delete */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            role="checkbox"
            aria-checked={isDone}
            aria-label={`Mark "${task.title}" as ${isDone ? 'incomplete' : 'complete'}`}
            onClick={onToggleDone}
            className="inline-flex items-center gap-2 rounded py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
          >
            <span
              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors ${
                isDone
                  ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                  : 'border-slate-600 bg-[#0B101B] text-transparent hover:border-slate-400'
              }`}
            >
              <Check className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />
            </span>
            <span className={isDone ? 'text-emerald-400' : 'text-slate-400'}>
              {isDone ? 'Done' : 'Active'}
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-1">
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {task.hoursLabel}
            </span>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Delete task "${task.title}"`}
              title="Delete task"
              className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-red-950/60 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Assigned Teammate & Primary Skill Context */}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          <span className="font-semibold text-slate-200">
            {teammate?.name ?? task.teammateId}
          </span>
          {teammate && (
            <>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-[11px] text-emerald-300/85">
                {teammate.skills[0]}
              </span>
            </>
          )}
        </div>

        {/* Task Title */}
        <h3
          className={`mt-2 text-sm font-medium leading-snug transition-colors ${
            isDone
              ? 'text-slate-400 line-through decoration-emerald-500/50'
              : 'text-slate-100'
          }`}
        >
          {task.title}
        </h3>
      </div>

      {/* Deliverable + Inline Reassign Selector */}
      <div className="mt-3 space-y-2.5 border-t border-slate-800/80 pt-2.5">
        <p className={`text-xs leading-relaxed ${isDone ? 'text-slate-500' : 'text-slate-400'}`}>
          Deliverable:{' '}
          <span className={isDone ? 'text-slate-400' : 'text-slate-300'}>
            {task.deliverable}
          </span>
        </p>

        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={`reassign-${task.id}`}
            className="text-[11px] font-medium text-slate-500"
          >
            Assignee
          </label>
          <div className="relative min-w-0 flex-1 max-w-[180px]">
            <select
              id={`reassign-${task.id}`}
              aria-label={`Reassign task "${task.title}"`}
              value={task.teammateId}
              onChange={(e) => onReassign(e.target.value)}
              className="h-7 w-full appearance-none rounded border border-slate-700/80 bg-[#0D1320] pl-2 pr-6 text-[11px] font-medium text-slate-200 transition-colors hover:border-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
            >
              {roster.map((member) => (
                <option
                  key={member.id}
                  value={member.id}
                  className="bg-[#0F1522] text-slate-100"
                >
                  {member.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
