import assert from 'node:assert/strict';
import test from 'node:test';
import { DEMO_MISSIONS } from '../data/demoMissions.ts';
import { getInstantDemoPivotPlan } from '../data/demoPivots.ts';
import { activatePanicMode } from './panicLogic.ts';
import {
  buildFreshWorkspaceState,
  resetActiveDemoInState,
} from './resetOperations.ts';

test('resetActiveDemoInState restores only the active preloaded demo to factory defaults', () => {
  const fresh = buildFreshWorkspaceState(DEMO_MISSIONS, 1_700_000_000_000);
  const targetDemo = DEMO_MISSIONS[0];
  const otherDemo = DEMO_MISSIONS[1];
  const pivot = getInstantDemoPivotPlan(targetDemo, 'Code Broke (Under 3h Left)');

  const modified = {
    ...fresh,
    activeMissionId: targetDemo.id,
    scopeByMission: {
      ...fresh.scopeByMission,
      [targetDemo.id]: [],
      [otherDemo.id]: [{ ...otherDemo.scopeItems[0], title: 'Custom Other Edit' }],
    },
    timersByMission: {
      ...fresh.timersByMission,
      [targetDemo.id]: {
        remainingSeconds: 120,
        isRunning: false,
        lastUpdatedAt: 1_700_000_000_000,
      },
    },
    panicByMission: {
      [targetDemo.id]: activatePanicMode('Code Broke (Under 3h Left)', pivot),
    },
  };

  const reset = resetActiveDemoInState(modified, DEMO_MISSIONS, 1_700_000_500_000);

  assert.equal(reset.scopeByMission[targetDemo.id].length, targetDemo.scopeItems.length);
  assert.equal(
    reset.timersByMission[targetDemo.id].remainingSeconds,
    targetDemo.durationHours * 3600,
  );
  assert.equal(reset.panicByMission[targetDemo.id].isActive, false);
  assert.equal(reset.panicByMission[targetDemo.id].pivotPlan, null);

  // Other demo edits remain untouched
  assert.equal(reset.scopeByMission[otherDemo.id][0].title, 'Custom Other Edit');
});

test('buildFreshWorkspaceState resets custom missions, active tab, timers, and panic state cleanly', () => {
  const fresh = buildFreshWorkspaceState(DEMO_MISSIONS, 1_700_000_000_000);

  assert.equal(fresh.activeMissionId, DEMO_MISSIONS[0].id);
  assert.equal(fresh.activeTab, 'scope');
  assert.deepEqual(fresh.customMissions, []);
  assert.deepEqual(fresh.panicByMission, {});
  assert.equal(
    fresh.scopeByMission[DEMO_MISSIONS[0].id].length,
    DEMO_MISSIONS[0].scopeItems.length,
  );
  assert.equal(
    fresh.timersByMission[DEMO_MISSIONS[0].id].remainingSeconds,
    DEMO_MISSIONS[0].durationHours * 3600,
  );
});
