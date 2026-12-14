import type { DemoMission, SurvivalPivotPlan } from '../types/mission';
import { formatSecondsHMS } from './timerLogic';

export class PanicPivotApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'PIVOT_FAILED', status = 500) {
    super(message);
    this.name = 'PanicPivotApiError';
    this.code = code;
    this.status = status;
  }
}

export async function generateLiveSurvivalPivot(
  mission: DemoMission,
  remainingSeconds: number,
  crisisSummary: string,
): Promise<SurvivalPivotPlan> {
  const completedMvp = mission.scopeItems
    .filter((i) => i.bucket === 'locked' && i.done)
    .map((i) => i.title);
  const unfinishedMvp = mission.scopeItems
    .filter((i) => i.bucket === 'locked' && !i.done)
    .map((i) => i.title);

  let response: Response;
  try {
    response = await fetch('/api/panic/pivot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectTitle: mission.title,
        concept: mission.problemSummary,
        remainingTimeLabel: formatSecondsHMS(remainingSeconds),
        completedMvp,
        unfinishedMvp,
        roster: mission.roster.map((m) => ({ name: m.name, skills: m.skills })),
        crisisSummary: crisisSummary.trim(),
      }),
    });
  } catch {
    throw new PanicPivotApiError(
      'Unable to reach the ZeroHour Survival Pivot engine. Retry Pivot or load the instant fallback pivot.',
      'NETWORK_ERROR',
      0,
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    throw new PanicPivotApiError(
      'Received an unreadable response from the Survival Pivot engine. Retry Pivot or load the instant fallback.',
      'INVALID_JSON',
      response.status,
    );
  }

  if (!response.ok) {
    const errObj = (data ?? {}) as { error?: string; code?: string };
    throw new PanicPivotApiError(
      errObj.error || 'Could not generate Survival Pivot. Retry or load the instant fallback.',
      errObj.code || 'UPSTREAM_ERROR',
      response.status,
    );
  }

  const parsed = data as { pivotPlan?: SurvivalPivotPlan };
  if (!parsed?.pivotPlan || typeof parsed.pivotPlan.id !== 'string') {
    throw new PanicPivotApiError(
      'Generated Survival Pivot plan was incomplete. Click Retry Pivot or load the instant fallback.',
      'MALFORMED_PIVOT',
      502,
    );
  }

  return parsed.pivotPlan;
}
