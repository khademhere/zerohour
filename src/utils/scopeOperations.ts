import type { ScopeBucket, ScopeItem } from '../types/mission';

export const DEFAULT_KILL_TRAP_REASON = 'Cut to protect demo deadline';

export interface AddScopeItemInput {
  bucket: ScopeBucket;
  title: string;
  description?: string;
  ownerName?: string;
  estimatedHours?: string;
  trapReason?: string;
}

export interface UpdateScopeItemInput {
  title: string;
  description?: string;
  trapReason?: string;
}

export interface MoveScopeResult {
  items: ScopeItem[];
  needsTrapPrompt: boolean;
}

export function toggleScopeItemDone(items: ScopeItem[], itemId: string): ScopeItem[] {
  return items.map((item) => {
    if (item.id !== itemId) {
      return item;
    }
    if (item.bucket === 'kill') {
      return item;
    }
    return {
      ...item,
      done: !item.done,
    };
  });
}

export function moveScopeItem(
  items: ScopeItem[],
  itemId: string,
  targetBucket: ScopeBucket,
  customTrapReason?: string,
): MoveScopeResult {
  const existing = items.find((item) => item.id === itemId);
  if (!existing || existing.bucket === targetBucket) {
    return { items, needsTrapPrompt: false };
  }

  const movingFromKill = existing.bucket === 'kill';
  const movingToKill = targetBucket === 'kill';
  const hadTrapReason = Boolean(existing.trapReason && existing.trapReason.trim().length > 0);
  const suppliedReason = customTrapReason?.trim();

  const nextOwner =
    movingFromKill && existing.ownerName === 'Cut by Team'
      ? 'Team'
      : existing.ownerName;

  const nextEstimate = movingFromKill
    ? existing.estimatedHours.replace(/^Saved\s+/i, '')
    : existing.estimatedHours;

  const updatedItem: ScopeItem = {
    ...existing,
    bucket: targetBucket,
    done: movingToKill || movingFromKill ? false : Boolean(existing.done),
    ownerName: nextOwner,
    estimatedHours: nextEstimate,
    trapReason: movingToKill
      ? suppliedReason || (hadTrapReason ? existing.trapReason!.trim() : DEFAULT_KILL_TRAP_REASON)
      : existing.trapReason,
  };

  const remaining = items.filter((item) => item.id !== itemId);
  return {
    items: [...remaining, updatedItem],
    needsTrapPrompt: movingToKill && !hadTrapReason && !suppliedReason,
  };
}

export function updateScopeItem(
  items: ScopeItem[],
  itemId: string,
  updates: UpdateScopeItemInput,
): ScopeItem[] {
  const trimmedTitle = updates.title.trim();
  if (!trimmedTitle) {
    return items;
  }

  return items.map((item) => {
    if (item.id !== itemId) {
      return item;
    }

    const nextDescription =
      updates.description !== undefined ? updates.description.trim() : item.description;

    const nextTrapReason =
      item.bucket === 'kill'
        ? updates.trapReason !== undefined
          ? updates.trapReason.trim() || DEFAULT_KILL_TRAP_REASON
          : item.trapReason || DEFAULT_KILL_TRAP_REASON
        : item.trapReason;

    return {
      ...item,
      title: trimmedTitle,
      description: nextDescription,
      trapReason: nextTrapReason,
    };
  });
}

export function addScopeItem(
  items: ScopeItem[],
  input: AddScopeItemInput,
  idFactory?: () => string,
): ScopeItem[] {
  const trimmedTitle = input.title.trim();
  if (!trimmedTitle) {
    return items;
  }

  const id =
    idFactory?.() ??
    `custom-${input.bucket}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const trimmedDescription = input.description?.trim() ?? '';
  const trimmedOwner = input.ownerName?.trim() || 'Team';
  const trimmedEstimate =
    input.estimatedHours?.trim() || (input.bucket === 'kill' ? 'Time saved' : '2h');

  const newItem: ScopeItem = {
    id,
    bucket: input.bucket,
    title: trimmedTitle,
    description: trimmedDescription,
    ownerName: input.bucket === 'kill' ? 'Cut by Team' : trimmedOwner,
    estimatedHours: trimmedEstimate,
    done: false,
    ...(input.bucket === 'kill'
      ? {
          trapReason: input.trapReason?.trim() || DEFAULT_KILL_TRAP_REASON,
        }
      : {}),
  };

  return [...items, newItem];
}

export function deleteScopeItem(items: ScopeItem[], itemId: string): ScopeItem[] {
  return items.filter((item) => item.id !== itemId);
}
