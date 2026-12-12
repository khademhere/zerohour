import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_MISSIONS } from '../data/demoMissions';
import {
  buildDefaultPhasesMap,
  buildDefaultScopeMap,
  buildDefaultTimersMap,
  parseStoredState,
} from './missionLogic';
import {
  addTimelineTask,
  computePhaseProgress,
  computeTeammateProgress,
  deleteTimelineTask,
  filterTimelinePhases,
  reassignTimelineTask,
  toggleTimelineTaskDone,
} from './timelineOperations';

test('toggling a timeline task updates both teammate progress and phase progress', () => {
  const mission = DEMO_MISSIONS[0];
  const phase = mission.phases[1]; // Core Build
  const task = phase.tasks[0]; // Arjun's task

  const beforeTeammate = computeTeammateProgress(mission.roster, mission.phases).find(
    (p) => p.teammateId === task.teammateId,
  )!;
  const beforePhase = computePhaseProgress(phase);

  const updated = toggleTimelineTaskDone(mission.phases, phase.id, task.id);
  const afterTeammate = computeTeammateProgress(mission.roster, updated).find(
    (p) => p.teammateId === task.teammateId,
  )!;
  const afterPhase = computePhaseProgress(updated[1]);

  const expectedDelta = task.done ? -1 : 1;
  assert.equal(afterTeammate.completedCount, beforeTeammate.completedCount + expectedDelta);
  assert.equal(afterPhase.completedCount, beforePhase.completedCount + expectedDelta);
});

test('reassigning a task immediately shifts totals between old and new teammates', () => {
  const mission = DEMO_MISSIONS[0];
  const phase = mission.phases[1];
  const arjunTask = phase.tasks.find((t) => t.teammateId === 'arjun')!;

  const before = computeTeammateProgress(mission.roster, mission.phases);
  const beforeArjun = before.find((p) => p.teammateId === 'arjun')!;
  const beforeMaya = before.find((p) => p.teammateId === 'maya')!;

  const updated = reassignTimelineTask(mission.phases, phase.id, arjunTask.id, 'maya');
  const after = computeTeammateProgress(mission.roster, updated);
  const afterArjun = after.find((p) => p.teammateId === 'arjun')!;
  const afterMaya = after.find((p) => p.teammateId === 'maya')!;

  assert.equal(afterArjun.totalCount, beforeArjun.totalCount - 1);
  assert.equal(afterMaya.totalCount, beforeMaya.totalCount + 1);
});

test('adding and deleting timeline tasks updates phase and teammate counts cleanly', () => {
  const mission = DEMO_MISSIONS[2]; // 12h Campus Study Sprint
  const phase = mission.phases[2];

  const withAdded = addTimelineTask(
    mission.phases,
    phase.id,
    {
      title: 'Verify campus Wi-Fi fallback mode',
      teammateId: 'chloe',
      deliverable: 'Offline cache verified',
    },
    () => 'custom-task-test',
  );
  assert.equal(withAdded[2].tasks.length, phase.tasks.length + 1);
  assert.ok(withAdded[2].tasks.some((t) => t.id === 'custom-task-test'));

  // Blank title is ignored
  const ignored = addTimelineTask(withAdded, phase.id, {
    title: '   ',
    teammateId: 'chloe',
  });
  assert.equal(ignored[2].tasks.length, withAdded[2].tasks.length);

  const afterDelete = deleteTimelineTask(withAdded, phase.id, 'custom-task-test');
  assert.equal(afterDelete[2].tasks.length, phase.tasks.length);
});

test('filterTimelinePhases filters by teammate and phase independently or together', () => {
  const mission = DEMO_MISSIONS[1]; // 36h Disaster Response Tracker
  const onlySofia = filterTimelinePhases(mission.phases, 'sofia', null);
  assert.equal(onlySofia.length, 4);
  for (const phase of onlySofia) {
    assert.ok(phase.tasks.every((t) => t.teammateId === 'sofia'));
  }

  const onlyPhase2 = filterTimelinePhases(mission.phases, null, mission.phases[1].id);
  assert.equal(onlyPhase2.length, 1);
  assert.equal(onlyPhase2[0].id, mission.phases[1].id);

  const both = filterTimelinePhases(mission.phases, 'kenji', mission.phases[1].id);
  assert.equal(both.length, 1);
  assert.ok(both[0].tasks.every((t) => t.teammateId === 'kenji'));
});

test('parseStoredState persists per-mission timeline edits and timer states independently', () => {
  const now = 1_700_000_000_000;
  const validIds = DEMO_MISSIONS.map((m) => m.id);
  const defaultScope = buildDefaultScopeMap(DEMO_MISSIONS);
  const defaultPhases = buildDefaultPhasesMap(DEMO_MISSIONS);
  const defaultTimers = buildDefaultTimersMap(DEMO_MISSIONS, now);

  const editedPhases0 = addTimelineTask(
    defaultPhases[validIds[0]],
    defaultPhases[validIds[0]][0].id,
    { title: 'Record 30s teaser clip', teammateId: 'devon' },
    () => 'custom-persist-1',
  );

  const stored = JSON.stringify({
    activeMissionId: validIds[0],
    activeTab: 'timeline',
    scopeByMission: defaultScope,
    phasesByMission: {
      [validIds[0]]: editedPhases0,
    },
    timersByMission: {
      [validIds[0]]: { remainingSeconds: 5400, isRunning: false, lastUpdatedAt: now },
    },
  });

  const restored = parseStoredState(
    stored,
    validIds,
    validIds[0],
    defaultScope,
    defaultPhases,
    defaultTimers,
  );

  assert.equal(restored.activeTab, 'timeline');
  assert.ok(restored.phasesByMission[validIds[0]][0].tasks.some((t) => t.id === 'custom-persist-1'));
  assert.equal(restored.timersByMission[validIds[0]].remainingSeconds, 5400);
  assert.equal(restored.timersByMission[validIds[0]].isRunning, false);
  // Demo 2 stays untouched at its default 36h duration
  assert.equal(restored.timersByMission[validIds[1]].remainingSeconds, 36 * 3600);
});
