import type { DemoMission, PersistedStage1State } from '../types/mission';
import {
  buildDefaultPhasesMap,
  buildDefaultScopeMap,
  buildDefaultTimersMap,
  parseStoredState,
} from './missionLogic';

export const STORAGE_KEY = 'zerohour_stage1_state_v1';

export function loadStage1State(missions: DemoMission[]): PersistedStage1State {
  const validIds = missions.map((m) => m.id);
  const defaultId = missions[0].id;
  const nowMs = Date.now();
  const defaultScopeMap = buildDefaultScopeMap(missions);
  const defaultPhasesMap = buildDefaultPhasesMap(missions);
  const defaultTimersMap = buildDefaultTimersMap(missions, nowMs);

  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {
        activeMissionId: defaultId,
        activeTab: 'scope',
        customMissions: [],
        scopeByMission: defaultScopeMap,
        phasesByMission: defaultPhasesMap,
        timersByMission: defaultTimersMap,
        panicByMission: {},
      };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return parseStoredState(
      raw,
      validIds,
      defaultId,
      defaultScopeMap,
      defaultPhasesMap,
      defaultTimersMap,
    );
  } catch {
    return {
      activeMissionId: defaultId,
      activeTab: 'scope',
      customMissions: [],
      scopeByMission: defaultScopeMap,
      phasesByMission: defaultPhasesMap,
      timersByMission: defaultTimersMap,
      panicByMission: {},
    };
  }
}

export function saveStage1State(state: PersistedStage1State): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or storage restriction errors silently.
  }
}

export function clearAllSavedStorage(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem('zerohour_mission_setup_draft_v1');
  } catch {
    // Ignore storage restriction errors silently.
  }
}
