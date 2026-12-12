import type { DemoMission, PersistedStage1State } from '../types/mission';
import { buildDefaultScopeMap, parseStoredState } from './missionLogic';

export const STORAGE_KEY = 'zerohour_stage1_state_v1';

export function loadStage1State(missions: DemoMission[]): PersistedStage1State {
  const validIds = missions.map((m) => m.id);
  const defaultId = missions[0].id;
  const defaultScopeMap = buildDefaultScopeMap(missions);

  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {
        activeMissionId: defaultId,
        activeTab: 'scope',
        scopeByMission: defaultScopeMap,
      };
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return parseStoredState(raw, validIds, defaultId, defaultScopeMap);
  } catch {
    return {
      activeMissionId: defaultId,
      activeTab: 'scope',
      scopeByMission: defaultScopeMap,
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
