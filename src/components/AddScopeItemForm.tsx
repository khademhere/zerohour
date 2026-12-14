import { Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { ScopeBucket } from '../types/mission';
import { DEFAULT_KILL_TRAP_REASON } from '../utils/scopeOperations';

interface AddScopeItemFormProps {
  bucket: ScopeBucket;
  openRequestNonce?: number;
  onAdd: (input: {
    bucket: ScopeBucket;
    title: string;
    description?: string;
    ownerName?: string;
    estimatedHours?: string;
    trapReason?: string;
  }) => void;
}

const BUCKET_META: Record<
  ScopeBucket,
  {
    buttonLabel: string;
    submitLabel: string;
    titlePlaceholder: string;
    accentSubmit: string;
    triggerHover: string;
  }
> = {
  locked: {
    buttonLabel: 'Add to Locked MVP',
    submitLabel: 'Add MVP Item',
    titlePlaceholder: 'e.g., Fallback demo dataset loader',
    accentSubmit: 'border-emerald-500/60 bg-emerald-600 text-white hover:bg-emerald-500',
    triggerHover: 'hover:border-emerald-500/40 hover:text-emerald-300',
  },
  stretch: {
    buttonLabel: 'Add to Stretch',
    submitLabel: 'Add Stretch Item',
    titlePlaceholder: 'e.g., Dark/light export preview',
    accentSubmit: 'border-amber-500/60 bg-amber-600 text-white hover:bg-amber-500',
    triggerHover: 'hover:border-amber-500/40 hover:text-amber-300',
  },
  kill: {
    buttonLabel: 'Add to Kill-List',
    submitLabel: 'Add to Kill-List',
    titlePlaceholder: 'e.g., Custom OAuth role system',
    accentSubmit: 'border-red-500/60 bg-red-600 text-white hover:bg-red-500',
    triggerHover: 'hover:border-red-500/40 hover:text-red-300',
  },
};

export function AddScopeItemForm({
  bucket,
  openRequestNonce = 0,
  onAdd,
}: AddScopeItemFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [estimatedHours, setEstimatedHours] = useState('');
  const [trapReason, setTrapReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (openRequestNonce > 0) {
      setIsOpen(true);
    }
  }, [openRequestNonce]);

  const meta = BUCKET_META[bucket];

  const resetForm = () => {
    setTitle('');
    setOwnerName('');
    setEstimatedHours('');
    setTrapReason('');
    setError(null);
    setIsOpen(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter a feature title before adding.');
      return;
    }

    onAdd({
      bucket,
      title,
      ownerName: ownerName.trim() || undefined,
      estimatedHours: estimatedHours.trim() || undefined,
      ...(bucket === 'kill' ? { trapReason } : {}),
    });
    resetForm();
  };

  if (!isOpen) {
    return (
      <div className="border-t border-slate-800/80 p-3">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={meta.buttonLabel}
          className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-slate-700/90 bg-[#0F1522]/60 px-3 text-xs font-medium text-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${meta.triggerHover}`}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Item</span>
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-800/80 p-3.5">
      <form
        onSubmit={handleSubmit}
        className="space-y-2.5 rounded-md border border-slate-700/90 bg-[#121927] p-3"
      >
        <div>
          <label
            htmlFor={`add-title-${bucket}`}
            className="block text-[11px] font-medium text-slate-300"
          >
            Feature or task title
          </label>
          <input
            id={`add-title-${bucket}`}
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') resetForm();
            }}
            placeholder={meta.titlePlaceholder}
            autoFocus
            className="mt-1 h-9 w-full rounded border border-slate-700 bg-[#0B101B] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
          />
          {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
        </div>

        {bucket === 'kill' ? (
          <div>
            <label
              htmlFor={`add-trap-${bucket}`}
              className="block text-[11px] font-medium text-red-300"
            >
              Trap Reason (optional)
            </label>
            <input
              id={`add-trap-${bucket}`}
              type="text"
              value={trapReason}
              onChange={(e) => setTrapReason(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') resetForm();
              }}
              placeholder={DEFAULT_KILL_TRAP_REASON}
              className="mt-1 h-9 w-full rounded border border-red-500/35 bg-[#0B101B] px-2.5 text-xs text-red-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400"
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                htmlFor={`add-owner-${bucket}`}
                className="block text-[11px] font-medium text-slate-400"
              >
                Owner (optional)
              </label>
              <input
                id={`add-owner-${bucket}`}
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="e.g. Maya"
                className="mt-1 h-8 w-full rounded border border-slate-700 bg-[#0B101B] px-2 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
              />
            </div>
            <div>
              <label
                htmlFor={`add-est-${bucket}`}
                className="block text-[11px] font-medium text-slate-400"
              >
                Est. hours (optional)
              </label>
              <input
                id={`add-est-${bucket}`}
                type="text"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                placeholder="e.g. 2h"
                className="mt-1 h-8 w-full rounded border border-slate-700 bg-[#0B101B] px-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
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
            className={`inline-flex h-8 items-center gap-1 rounded border px-3 text-xs font-semibold transition-colors ${meta.accentSubmit}`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{meta.submitLabel}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
