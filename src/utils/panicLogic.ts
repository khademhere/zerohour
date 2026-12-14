import type {
  FallbackStep,
  JudgeQA,
  KeepVsMockItem,
  MissionPanicState,
  SurvivalPivotPlan,
} from '../types/mission';

export class MalformedPivotError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MalformedPivotError';
  }
}

export function createDefaultPanicState(): MissionPanicState {
  return {
    isActive: false,
    selectedCrisis: '',
    pivotPlan: null,
  };
}

export function activatePanicMode(
  crisisSummary: string,
  pivotPlan: SurvivalPivotPlan,
  nowIso: string = new Date().toISOString(),
): MissionPanicState {
  return {
    isActive: true,
    selectedCrisis: crisisSummary.trim() || pivotPlan.crisisSummary,
    pivotPlan,
    activatedAt: nowIso,
  };
}

export function standDownPanicMode(
  current: MissionPanicState | undefined,
): MissionPanicState {
  if (!current) {
    return createDefaultPanicState();
  }
  return {
    ...current,
    isActive: false,
  };
}

export function reactivateLastPivot(
  current: MissionPanicState | undefined,
  nowIso: string = new Date().toISOString(),
): MissionPanicState {
  if (!current || !current.pivotPlan) {
    return createDefaultPanicState();
  }
  return {
    ...current,
    isActive: true,
    activatedAt: nowIso,
  };
}

export function toggleFallbackStep(
  current: MissionPanicState | undefined,
  stepId: string,
): MissionPanicState {
  if (!current || !current.pivotPlan) {
    return current ?? createDefaultPanicState();
  }
  return {
    ...current,
    pivotPlan: {
      ...current.pivotPlan,
      fallbackSteps: current.pivotPlan.fallbackSteps.map((step) =>
        step.id === stepId ? { ...step, done: !step.done } : step,
      ),
    },
  };
}

export function computeFallbackProgress(plan: SurvivalPivotPlan | null): {
  doneCount: number;
  totalCount: number;
  percentage: number;
} {
  if (!plan || plan.fallbackSteps.length === 0) {
    return { doneCount: 0, totalCount: 0, percentage: 0 };
  }
  const totalCount = plan.fallbackSteps.length;
  const doneCount = plan.fallbackSteps.filter((s) => s.done).length;
  return {
    doneCount,
    totalCount,
    percentage: Math.round((doneCount / totalCount) * 100),
  };
}

function asCleanString(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export function normalizeSurvivalPivotPayload(
  raw: unknown,
  crisisSummary: string,
  options?: { planId?: string; generatedAt?: string },
): SurvivalPivotPlan {
  if (!raw || typeof raw !== 'object') {
    throw new MalformedPivotError(
      'The Survival Pivot engine returned an unreadable response. Click Retry Pivot.',
    );
  }

  const data = raw as Record<string, unknown>;
  const planId =
    options?.planId ??
    `pivot-ai-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const generatedAt = options?.generatedAt ?? new Date().toISOString();

  const headline =
    asCleanString(data.headline) || 'Emergency Scope Lock & Fallback Demo Plan';

  const rawKeepLive = Array.isArray(data.keepLive) ? data.keepLive : [];
  const keepLive: KeepVsMockItem[] = rawKeepLive
    .map((entry): KeepVsMockItem | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const feature = asCleanString(obj.feature);
      const reason = asCleanString(obj.reason);
      if (!feature) return null;
      return {
        feature,
        reason: reason || 'Core proof point required for the live judge walkthrough.',
      };
    })
    .filter((i): i is KeepVsMockItem => i !== null)
    .slice(0, 5);

  const rawMock = Array.isArray(data.mockCleanly) ? data.mockCleanly : [];
  const mockCleanly: KeepVsMockItem[] = rawMock
    .map((entry): KeepVsMockItem | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const feature = asCleanString(obj.feature);
      const reason = asCleanString(obj.reason);
      if (!feature) return null;
      return {
        feature,
        reason: reason || 'Stub with clean deterministic data right now to stop losing hours.',
      };
    })
    .filter((i): i is KeepVsMockItem => i !== null)
    .slice(0, 5);

  const rawSteps = Array.isArray(data.fallbackSteps) ? data.fallbackSteps : [];
  const fallbackSteps: FallbackStep[] = rawSteps
    .map((entry, idx): FallbackStep | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const title = asCleanString(obj.title);
      if (!title) return null;
      return {
        id: `${planId}-step-${idx + 1}`,
        title,
        detail:
          asCleanString(obj.detail) ||
          'Execute immediately and verify on the presentation device.',
        ownerHint: asCleanString(obj.ownerHint) || undefined,
        done: false,
      };
    })
    .filter((i): i is FallbackStep => i !== null)
    .slice(0, 6);

  const rawQA = Array.isArray(data.judgeQA) ? data.judgeQA : [];
  const judgeQA: JudgeQA[] = rawQA
    .map((entry, idx): JudgeQA | null => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const question = asCleanString(obj.question);
      const answer = asCleanString(obj.answer);
      if (!question || !answer) return null;
      return {
        id: `${planId}-qa-${idx + 1}`,
        question,
        answer,
      };
    })
    .filter((i): i is JudgeQA => i !== null)
    .slice(0, 4);

  if (
    keepLive.length === 0 ||
    mockCleanly.length === 0 ||
    fallbackSteps.length < 2 ||
    judgeQA.length < 2
  ) {
    throw new MalformedPivotError(
      'Generated Survival Pivot plan was incomplete. Click Retry Pivot or load the instant fallback.',
    );
  }

  return {
    id: planId,
    source: 'ai',
    crisisSummary: crisisSummary.trim() || 'Emergency Hackathon Crisis',
    headline,
    generatedAt,
    keepLive,
    mockCleanly,
    fallbackSteps,
    judgeQA,
  };
}
