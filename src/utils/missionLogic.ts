import type {
  DemoMission,
  MissionTimerState,
  PersistedStage1State,
  PhaseTask,
  ScopeBucket,
  ScopeItem,
  ShipReadiness,
  TimelinePhase,
  WorkspaceTab,
} from '../types/mission';
import { createDefaultTimerState } from './timerLogic';

export const VALID_TABS: readonly WorkspaceTab[] = [
  'scope',
  'timeline',
  'setup',
  'crisis',
] as const;

const VALID_BUCKETS: readonly ScopeBucket[] = ['locked', 'stretch', 'kill'] as const;

export function calculateShipReadiness(scopeItems: ScopeItem[]): ShipReadiness {
  const lockedItems = scopeItems.filter((item) => item.bucket === 'locked');
  const totalCount = lockedItems.length;
  const doneCount = lockedItems.filter((item) => Boolean(item.done)).length;

  if (totalCount === 0) {
    return {
      doneCount: 0,
      totalCount: 0,
      percentage: 0,
      level: 'low',
      label: 'No MVP Locked',
    };
  }

  const percentage = Math.round((doneCount / totalCount) * 100);

  if (percentage >= 60) {
    return {
      doneCount,
      totalCount,
      percentage,
      level: 'healthy',
      label: 'On Track',
    };
  }

  if (percentage >= 30) {
    return {
      doneCount,
      totalCount,
      percentage,
      level: 'caution',
      label: 'In Build',
    };
  }

  return {
    doneCount,
    totalCount,
    percentage,
    level: 'low',
    label: 'Early Build',
  };
}

export function formatCountdown(durationHours: number): string {
  const safeHours = Math.max(0, Math.floor(durationHours));
  const hh = String(safeHours).padStart(2, '0');
  return `${hh}:00:00`;
}

export function getMissionById(
  missions: DemoMission[],
  id: string | null | undefined,
): DemoMission {
  const found = missions.find((mission) => mission.id === id);
  return found ?? missions[0];
}

export function isValidTab(value: unknown): value is WorkspaceTab {
  return typeof value === 'string' && (VALID_TABS as readonly string[]).includes(value);
}

function isValidScopeItem(value: unknown): value is ScopeItem {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.title === 'string' &&
    item.title.trim().length > 0 &&
    typeof item.bucket === 'string' &&
    (VALID_BUCKETS as readonly string[]).includes(item.bucket) &&
    typeof item.description === 'string' &&
    typeof item.ownerName === 'string' &&
    typeof item.estimatedHours === 'string'
  );
}

function isValidPhaseTask(value: unknown): value is PhaseTask {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const task = value as Record<string, unknown>;
  return (
    typeof task.id === 'string' &&
    task.id.length > 0 &&
    typeof task.teammateId === 'string' &&
    task.teammateId.length > 0 &&
    typeof task.title === 'string' &&
    task.title.trim().length > 0 &&
    typeof task.deliverable === 'string' &&
    typeof task.hoursLabel === 'string'
  );
}

function isValidTimelinePhase(value: unknown): value is TimelinePhase {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const phase = value as Record<string, unknown>;
  return (
    typeof phase.id === 'string' &&
    phase.id.length > 0 &&
    typeof phase.order === 'number' &&
    typeof phase.name === 'string' &&
    typeof phase.windowLabel === 'string' &&
    typeof phase.objective === 'string' &&
    Array.isArray(phase.tasks) &&
    phase.tasks.every(isValidPhaseTask)
  );
}

function isValidTimerState(value: unknown): value is MissionTimerState {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const timer = value as Record<string, unknown>;
  return (
    typeof timer.remainingSeconds === 'number' &&
    Number.isFinite(timer.remainingSeconds) &&
    timer.remainingSeconds >= 0 &&
    typeof timer.isRunning === 'boolean' &&
    typeof timer.lastUpdatedAt === 'number' &&
    Number.isFinite(timer.lastUpdatedAt)
  );
}

export function buildDefaultScopeMap(missions: DemoMission[]): Record<string, ScopeItem[]> {
  const map: Record<string, ScopeItem[]> = {};
  for (const mission of missions) {
    map[mission.id] = mission.scopeItems.map((item) => ({ ...item }));
  }
  return map;
}

export function buildDefaultPhasesMap(
  missions: DemoMission[],
): Record<string, TimelinePhase[]> {
  const map: Record<string, TimelinePhase[]> = {};
  for (const mission of missions) {
    map[mission.id] = mission.phases.map((phase) => ({
      ...phase,
      tasks: phase.tasks.map((task) => ({ ...task })),
    }));
  }
  return map;
}

export function buildDefaultTimersMap(
  missions: DemoMission[],
  nowMs: number = Date.now(),
): Record<string, MissionTimerState> {
  const map: Record<string, MissionTimerState> = {};
  for (const mission of missions) {
    map[mission.id] = createDefaultTimerState(mission.durationHours, nowMs);
  }
  return map;
}

export function parseStoredState(
  rawJson: string | null,
  validMissionIds: string[],
  defaultMissionId: string,
  defaultScopeByMission: Record<string, ScopeItem[]> = {},
  defaultPhasesByMission: Record<string, TimelinePhase[]> = {},
  defaultTimersByMission: Record<string, MissionTimerState> = {},
): PersistedStage1State {
  const fallback: PersistedStage1State = {
    activeMissionId: defaultMissionId,
    activeTab: 'scope',
    scopeByMission: { ...defaultScopeByMission },
    phasesByMission: { ...defaultPhasesByMission },
    timersByMission: { ...defaultTimersByMission },
  };

  if (!rawJson) {
    return fallback;
  }

  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') {
      return fallback;
    }

    const record = parsed as Record<string, unknown>;
    const missionId =
      typeof record.activeMissionId === 'string' &&
      validMissionIds.includes(record.activeMissionId)
        ? record.activeMissionId
        : defaultMissionId;

    const activeTab: WorkspaceTab = isValidTab(record.activeTab)
      ? record.activeTab
      : 'scope';

    const scopeByMission: Record<string, ScopeItem[]> = { ...defaultScopeByMission };
    if (record.scopeByMission && typeof record.scopeByMission === 'object') {
      const storedMap = record.scopeByMission as Record<string, unknown>;
      for (const id of validMissionIds) {
        const candidate = storedMap[id];
        if (Array.isArray(candidate) && candidate.every(isValidScopeItem)) {
          scopeByMission[id] = candidate.map((item) => ({
            ...item,
            done: item.bucket === 'kill' ? false : Boolean(item.done),
          }));
        }
      }
    }

    const phasesByMission: Record<string, TimelinePhase[]> = { ...defaultPhasesByMission };
    if (record.phasesByMission && typeof record.phasesByMission === 'object') {
      const storedPhases = record.phasesByMission as Record<string, unknown>;
      for (const id of validMissionIds) {
        const candidate = storedPhases[id];
        if (Array.isArray(candidate) && candidate.every(isValidTimelinePhase)) {
          phasesByMission[id] = candidate.map((phase) => ({
            ...phase,
            tasks: phase.tasks.map((task) => ({
              ...task,
              done: Boolean(task.done),
            })),
          }));
        }
      }
    }

    const timersByMission: Record<string, MissionTimerState> = { ...defaultTimersByMission };
    if (record.timersByMission && typeof record.timersByMission === 'object') {
      const storedTimers = record.timersByMission as Record<string, unknown>;
      for (const id of validMissionIds) {
        const candidate = storedTimers[id];
        if (isValidTimerState(candidate)) {
          timersByMission[id] = {
            remainingSeconds: Math.max(0, Math.floor(candidate.remainingSeconds)),
            isRunning: candidate.isRunning,
            lastUpdatedAt: candidate.lastUpdatedAt,
          };
        }
      }
    }

    return {
      activeMissionId: missionId,
      activeTab,
      scopeByMission,
      phasesByMission,
      timersByMission,
    };
  } catch {
    return fallback;
  }
}
