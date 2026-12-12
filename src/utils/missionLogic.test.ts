import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_MISSIONS } from '../data/demoMissions';
import {
  calculateShipReadiness,
  formatCountdown,
  getMissionById,
  parseStoredState,
} from './missionLogic';

test('calculateShipReadiness computes exact percentages for all 3 demo scenarios', () => {
  const health = calculateShipReadiness(DEMO_MISSIONS[0].scopeItems);
  assert.equal(health.doneCount, 2);
  assert.equal(health.totalCount, 5);
  assert.equal(health.percentage, 40);
  assert.equal(health.level, 'caution');

  const disaster = calculateShipReadiness(DEMO_MISSIONS[1].scopeItems);
  assert.equal(disaster.doneCount, 3);
  assert.equal(disaster.totalCount, 5);
  assert.equal(disaster.percentage, 60);
  assert.equal(disaster.level, 'healthy');

  const study = calculateShipReadiness(DEMO_MISSIONS[2].scopeItems);
  assert.equal(study.doneCount, 3);
  assert.equal(study.totalCount, 4);
  assert.equal(study.percentage, 75);
  assert.equal(study.level, 'healthy');
});

test('calculateShipReadiness handles empty locked MVP and ignores stretch/kill items', () => {
  const empty = calculateShipReadiness([
    {
      id: 's1',
      bucket: 'stretch',
      title: 'Stretch only',
      description: 'Desc',
      ownerName: 'Alex',
      estimatedHours: '2h',
      done: true,
    },
  ]);
  assert.equal(empty.totalCount, 0);
  assert.equal(empty.percentage, 0);
  assert.equal(empty.level, 'low');
});

test('formatCountdown formats mission durations cleanly as HH:00:00', () => {
  assert.equal(formatCountdown(24), '24:00:00');
  assert.equal(formatCountdown(36), '36:00:00');
  assert.equal(formatCountdown(12), '12:00:00');
  assert.equal(formatCountdown(8), '08:00:00');
  assert.equal(formatCountdown(-5), '00:00:00');
});

test('parseStoredState restores valid state and falls back safely on bad data', () => {
  const validIds = DEMO_MISSIONS.map((m) => m.id);
  const defaultId = validIds[0];

  const valid = parseStoredState(
    JSON.stringify({ activeMissionId: 'campus-study-12h', activeTab: 'crisis' }),
    validIds,
    defaultId,
  );
  assert.equal(valid.activeMissionId, 'campus-study-12h');
  assert.equal(valid.activeTab, 'crisis');

  const badTabAndId = parseStoredState(
    JSON.stringify({ activeMissionId: 'nonexistent', activeTab: 'unknown' }),
    validIds,
    defaultId,
  );
  assert.equal(badTabAndId.activeMissionId, defaultId);
  assert.equal(badTabAndId.activeTab, 'scope');

  const malformed = parseStoredState('{bad json', validIds, defaultId);
  assert.equal(malformed.activeMissionId, defaultId);
  assert.equal(malformed.activeTab, 'scope');
});

test('getMissionById returns matching mission or defaults to first mission', () => {
  assert.equal(getMissionById(DEMO_MISSIONS, 'disaster-tracker-36h').durationHours, 36);
  assert.equal(getMissionById(DEMO_MISSIONS, 'missing-id').id, DEMO_MISSIONS[0].id);
});

test('all 3 preloaded demo scenarios satisfy required Stage 1 content invariants', () => {
  assert.equal(DEMO_MISSIONS.length, 3);
  for (const mission of DEMO_MISSIONS) {
    const locked = mission.scopeItems.filter((i) => i.bucket === 'locked');
    const stretch = mission.scopeItems.filter((i) => i.bucket === 'stretch');
    const kill = mission.scopeItems.filter((i) => i.bucket === 'kill');

    assert.ok(locked.length >= 4, `${mission.id} needs >= 4 locked items`);
    assert.ok(locked.some((i) => i.done), `${mission.id} needs >= 1 done locked item`);
    assert.ok(stretch.length >= 2, `${mission.id} needs >= 2 stretch items`);
    assert.ok(kill.length >= 3, `${mission.id} needs >= 3 kill items`);
    for (const item of kill) {
      assert.ok(item.trapReason && item.trapReason.length > 20, `${item.id} needs blunt trap reason`);
    }

    assert.equal(mission.phases.length, 4, `${mission.id} needs 4 timeline phases`);
    const rosterIds = new Set(mission.roster.map((r) => r.id));
    for (const phase of mission.phases) {
      assert.ok(phase.tasks.length >= mission.roster.length, `${mission.id} ${phase.name} needs parallel tasks`);
      for (const task of phase.tasks) {
        assert.ok(rosterIds.has(task.teammateId), `${task.id} references valid teammate`);
      }
    }
  }
});
