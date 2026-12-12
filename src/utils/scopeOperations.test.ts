import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_MISSIONS } from '../data/demoMissions';
import { calculateShipReadiness, buildDefaultScopeMap, parseStoredState } from './missionLogic';
import {
  DEFAULT_KILL_TRAP_REASON,
  addScopeItem,
  deleteScopeItem,
  moveScopeItem,
  toggleScopeItemDone,
  updateScopeItem,
} from './scopeOperations';

test('toggling Locked MVP updates Ship-Readiness %, while Stretch does not inflate it', () => {
  const initial = DEMO_MISSIONS[0].scopeItems;
  assert.equal(calculateShipReadiness(initial).percentage, 40);

  // Toggle an unfinished Locked MVP item -> 3/5 = 60%
  const afterLockedToggle = toggleScopeItemDone(initial, 'hc-mvp-3');
  const lockedReadiness = calculateShipReadiness(afterLockedToggle);
  assert.equal(lockedReadiness.doneCount, 3);
  assert.equal(lockedReadiness.totalCount, 5);
  assert.equal(lockedReadiness.percentage, 60);

  // Toggle a Stretch item -> stays 60%
  const afterStretchToggle = toggleScopeItemDone(afterLockedToggle, 'hc-stretch-1');
  const stretchItem = afterStretchToggle.find((i) => i.id === 'hc-stretch-1');
  assert.equal(stretchItem?.done, true);
  assert.equal(calculateShipReadiness(afterStretchToggle).percentage, 60);

  // Attempting to toggle a Kill-List item is ignored
  const afterKillToggle = toggleScopeItemDone(afterStretchToggle, 'hc-kill-1');
  const killItem = afterKillToggle.find((i) => i.id === 'hc-kill-1');
  assert.equal(Boolean(killItem?.done), false);
});

test('moving an unfinished Locked MVP item out raises readiness, and adding to Locked MVP lowers it', () => {
  const initial = DEMO_MISSIONS[0].scopeItems; // 2/5 = 40%

  // Move unfinished hc-mvp-3 into Stretch -> 2/4 = 50%
  const movedToStretch = moveScopeItem(initial, 'hc-mvp-3', 'stretch');
  assert.equal(movedToStretch.needsTrapPrompt, false);
  assert.equal(calculateShipReadiness(movedToStretch.items).percentage, 50);

  // Move another unfinished hc-mvp-4 into Kill-List -> 2/3 = 67%, triggers trap prompt + default reason
  const movedToKill = moveScopeItem(movedToStretch.items, 'hc-mvp-4', 'kill');
  assert.equal(movedToKill.needsTrapPrompt, true);
  assert.equal(calculateShipReadiness(movedToKill.items).percentage, 67);
  const movedKillCard = movedToKill.items.find((i) => i.id === 'hc-mvp-4');
  assert.equal(movedKillCard?.trapReason, DEFAULT_KILL_TRAP_REASON);
  assert.equal(movedKillCard?.done, false);

  // Add a new unfinished Locked MVP item -> 2/4 = 50%
  const withNewMvp = addScopeItem(
    movedToKill.items,
    { bucket: 'locked', title: 'Offline Fallback Demo Mode' },
    () => 'custom-test-1',
  );
  assert.equal(calculateShipReadiness(withNewMvp).percentage, 50);
});

test('moving a card out of Kill-List into Locked MVP or Stretch keeps it uncompleted', () => {
  const initial = DEMO_MISSIONS[0].scopeItems;
  const restored = moveScopeItem(initial, 'hc-kill-1', 'locked');
  assert.equal(restored.needsTrapPrompt, false);
  const card = restored.items.find((i) => i.id === 'hc-kill-1');
  assert.equal(card?.bucket, 'locked');
  assert.equal(card?.done, false);
  assert.equal(card?.ownerName, 'Team');
  assert.equal(card?.estimatedHours, '7h');
  // 2 done out of 6 locked -> 33%
  assert.equal(calculateShipReadiness(restored.items).percentage, 33);
});

test('inline edit updates title and trapReason cleanly and ignores blank titles', () => {
  const initial = DEMO_MISSIONS[0].scopeItems;
  const unchanged = updateScopeItem(initial, 'hc-kill-1', { title: '   ' });
  assert.equal(unchanged.find((i) => i.id === 'hc-kill-1')?.title, initial.find((i) => i.id === 'hc-kill-1')?.title);

  const edited = updateScopeItem(initial, 'hc-kill-1', {
    title: 'OAuth Login & Patient DB',
    trapReason: 'Judges skip signup screens completely.',
  });
  const card = edited.find((i) => i.id === 'hc-kill-1');
  assert.equal(card?.title, 'OAuth Login & Patient DB');
  assert.equal(card?.trapReason, 'Judges skip signup screens completely.');
});

test('deleting all Locked MVP items cleanly computes 0% Ship-Readiness', () => {
  let items = DEMO_MISSIONS[2].scopeItems;
  for (const locked of items.filter((i) => i.bucket === 'locked')) {
    items = deleteScopeItem(items, locked.id);
  }
  const readiness = calculateShipReadiness(items);
  assert.equal(readiness.totalCount, 0);
  assert.equal(readiness.doneCount, 0);
  assert.equal(readiness.percentage, 0);
  assert.equal(readiness.level, 'low');
});

test('parseStoredState preserves per-mission scope edits independently', () => {
  const defaults = buildDefaultScopeMap(DEMO_MISSIONS);
  const validIds = DEMO_MISSIONS.map((m) => m.id);
  const editedMission0 = addScopeItem(
    defaults[validIds[0]],
    { bucket: 'kill', title: 'Blockchain Audit Trail', trapReason: 'Total judge distraction.' },
    () => 'custom-kill-99',
  );

  const stored = JSON.stringify({
    activeMissionId: validIds[1],
    activeTab: 'scope',
    scopeByMission: {
      [validIds[0]]: editedMission0,
    },
  });

  const restored = parseStoredState(stored, validIds, validIds[0], defaults);
  assert.equal(restored.activeMissionId, validIds[1]);
  assert.ok(restored.scopeByMission[validIds[0]].some((i) => i.id === 'custom-kill-99'));
  assert.equal(restored.scopeByMission[validIds[1]].length, defaults[validIds[1]].length);
});
