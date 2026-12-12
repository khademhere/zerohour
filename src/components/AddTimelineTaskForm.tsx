import { ChevronDown, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Teammate } from '../types/mission';

interface AddTimelineTaskFormProps {
  phaseId: string;
  phaseName: string;
  phaseWindowLabel: string;
  roster: Teammate[];
  defaultTeammateId: string;
  onAddTask: (input: {
    title: string;
    teammateId: string;
    deliverable?: string;
    hoursLabel?: string;
  }) => void;
}

export function AddTimelineTaskForm({
  phaseId,
  phaseName,
  phaseWindowLabel,
  roster,
  defaultTeammateId,
  onAddTask,
}: AddTimelineTaskFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [deliverable, setDeliverable] = useState('');
  const [teammateId, setTeammateId] = useState(defaultTeammateId);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTeammateId(defaultTeammateId);
  }, [defaultTeammateId]);

  const resetForm = () => {
    setTitle('');
    setDeliverable('');
    setTeammateId(defaultTeammateId);
    setError(null);
    setIsOpen(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter a task title before adding.');
      return;
    }

    onAddTask({
      title,
      teammateId,
      deliverable: deliverable.trim() || undefined,
      hoursLabel: phaseWindowLabel,
    });
    resetForm();
  };

  if (!isOpen) {
    return (
      <div className="border-t border-slate-800/80 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`Add task to ${phaseName}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-slate-700/90 bg-[#0F1522]/70 px-3 text-xs font-medium text-slate-300 transition-colors hover:border-emerald-500/45 hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Task to {phaseName}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-800/80 px-4 py-3.5 sm:px-5">
      <form
        onSubmit={handleSubmit}
        className="rounded-md border border-slate-700/90 bg-[#121927] p-3.5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label
              htmlFor={`add-task-title-${phaseId}`}
              className="block text-[11px] font-medium text-slate-300"
            >
              Task title
            </label>
            <input
              id={`add-task-title-${phaseId}`}
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') resetForm();
              }}
              placeholder="e.g., Record 60s backup demo reel"
              autoFocus
              className="mt-1 h-9 w-full rounded border border-slate-700 bg-[#0B101B] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
            />
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor={`add-task-deliverable-${phaseId}`}
              className="block text-[11px] font-medium text-slate-400"
            >
              Deliverable (optional)
            </label>
            <input
              id={`add-task-deliverable-${phaseId}`}
              type="text"
              value={deliverable}
              onChange={(e) => setDeliverable(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') resetForm();
              }}
              placeholder="e.g., Ready-to-play MP4 clip"
              className="mt-1 h-9 w-full rounded border border-slate-700 bg-[#0B101B] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor={`add-task-teammate-${phaseId}`}
              className="block text-[11px] font-medium text-slate-400"
            >
              Assign to
            </label>
            <div className="relative mt-1">
              <select
                id={`add-task-teammate-${phaseId}`}
                aria-label={`Assign new task in ${phaseName}`}
                value={teammateId}
                onChange={(e) => setTeammateId(e.target.value)}
                className="h-9 w-full appearance-none rounded border border-slate-700 bg-[#0B101B] pl-2.5 pr-7 text-xs font-medium text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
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
                className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex h-8 items-center gap-1 rounded border border-slate-700 bg-[#0F1522] px-2.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-slate-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cancel</span>
          </button>
          <button
            type="submit"
            className="inline-flex h-8 items-center gap-1 rounded border border-emerald-500/60 bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Task</span>
          </button>
        </div>
      </form>
    </div>
  );
}
