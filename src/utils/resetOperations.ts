import type { DemoMission, PersistedStage1State } from '../types/mission';
import {
  buildDefaultPhasesMap,
  buildDefaultScopeMap,
  buildDefaultTimersMap,
} from './missionLogic';
import { createDefaultPanicState } from './panicLogic';
import { createDefaultTimerState } from './timerLogic';

export function resetActiveDemoInState(
  state: PersistedStage1State,
  demoMissions: DemoMission[],
  nowMs: number = Date.now(),
): PersistedStage1State {
  const demo = demoMissions.find((m) => m.id === state.activeMissionId);
  if (!demo) {
    return state;
  }

  return {
    ...state,
    scopeByMission: {
      ...state.scopeByMission,
      [demo.id]: demo.scopeItems.map((item) => ({ ...item })),
    },
    phasesByMission: {
      ...state.phasesByMission,
      [demo.id]: demo.phases.map((phase) => ({
        ...phase,
        tasks: phase.tasks.map((task) => ({ ...task })),
      })),
    },
    timersByMission: {
      ...state.timersByMission,
      [demo.id]: createDefaultTimerState(demo.durationHours, nowMs),
    },
    panicByMission: {
      ...state.panicByMission,
      [demo.id]: createDefaultPanicState(),
    },
  };
}

export function buildFreshWorkspaceState(
  demoMissions: DemoMission[],
  nowMs: number = Date.now(),
): PersistedStage1State {
  return {
    activeMissionId: demoMissions[0].id,
    activeTab: 'scope',
    customMissions: [],
    scopeByMission: buildDefaultScopeMap(demoMissions),
    phasesByMission: buildDefaultPhasesMap(demoMissions),
    timersByMission: buildDefaultTimersMap(demoMissions, nowMs),
    panicByMission: {},
  };
}
