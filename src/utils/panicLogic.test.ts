import assert from 'node:assert/strict';
import test from 'node:test';
import { DEMO_MISSIONS } from '../data/demoMissions';
import { QUICK_CRISIS_PRESETS, getInstantDemoPivotPlan } from '../data/demoPivots';
import {
  buildDefaultPhasesMap,
  buildDefaultScopeMap,
  buildDefaultTimersMap,
  parseStoredState,
} from './missionLogic';
import {
  MalformedPivotError,
  activatePanicMode,
  computeFallbackProgress,
  normalizeSurvivalPivotPayload,
  reactivateLastPivot,
  standDownPanicMode,
  toggleFallbackStep,
} from './panicLogic';

test('all 3 preloaded demo scenarios return project-specific zero-API Survival Pivot plans', () => {
  for (const mission of DEMO_MISSIONS) {
    const plan = getInstantDemoPivotPlan(mission, QUICK_CRISIS_PRESETS[0]);
    assert.equal(plan.source, 'preset');
    assert.equal(plan.crisisSummary, QUICK_CRISIS_PRESETS[0]);
    assert.ok(plan.keepLive.length >= 2);
    assert.ok(plan.mockCleanly.length >= 2);
    assert.ok(plan.fallbackSteps.length >= 3);
    assert.ok(plan.judgeQA.length >= 3);
    assert.ok(plan.fallbackSteps.every((s) => s.done === false));
  }
});

test('activatePanicMode, toggleFallbackStep, standDownPanicMode, and reactivateLastPivot work cleanly', () => {
  const plan = getInstantDemoPivotPlan(DEMO_MISSIONS[0], 'Database deploy failed');
  let panic = activatePanicMode('Database deploy failed', plan, '2026-12-14T10:00:00.000Z');
  assert.equal(panic.isActive, true);
  assert.equal(computeFallbackProgress(panic.pivotPlan).doneCount, 0);

  // Toggle first two checklist steps
  panic = toggleFallbackStep(panic, plan.fallbackSteps[0].id);
  panic = toggleFallbackStep(panic, plan.fallbackSteps[1].id);
  const progress = computeFallbackProgress(panic.pivotPlan);
  assert.equal(progress.doneCount, 2);
  assert.equal(progress.percentage, Math.round((2 / plan.fallbackSteps.length) * 100));

  // Stand down keeps last pivot & checked progress intact
  const stoodDown = standDownPanicMode(panic);
  assert.equal(stoodDown.isActive, false);
  assert.ok(stoodDown.pivotPlan);
  assert.equal(computeFallbackProgress(stoodDown.pivotPlan).doneCount, 2);

  // Reactivating restores active state with existing plan
  const reactivated = reactivateLastPivot(stoodDown);
  assert.equal(reactivated.isActive, true);
  assert.equal(computeFallbackProgress(reactivated.pivotPlan).doneCount, 2);
});

test('normalizeSurvivalPivotPayload maps valid AI JSON cleanly and rejects incomplete payloads', () => {
  const raw = {
    headline: 'Cut Auth & Pin 5 Sample Cases',
    keepLive: [
      { feature: 'Check-In Form', reason: 'Already clickable.' },
    ],
    mockCleanly: [
      { feature: 'Backend DB', reason: 'Use local JSON right now.' },
    ],
    fallbackSteps: [
      { title: 'Seed sample cases', detail: 'Hardcode 5 cases', ownerHint: 'Arjun' },
      { title: 'Record 60s video', detail: 'Capture happy path', ownerHint: 'Devon' },
    ],
    judgeQA: [
      { question: 'Why is the API mocked?', answer: 'Pinned for stage reliability.' },
      { question: 'How does it scale?', answer: 'Clean contract swaps to cloud DB.' },
    ],
  };

  const normalized = normalizeSurvivalPivotPayload(raw, 'API / Integration Failed', {
    planId: 'pivot-ai-test',
  });
  assert.equal(normalized.source, 'ai');
  assert.equal(normalized.id, 'pivot-ai-test');
  assert.equal(normalized.fallbackSteps.length, 2);
  assert.equal(normalized.fallbackSteps[0].done, false);
  assert.equal(normalized.judgeQA.length, 2);

  assert.throws(
    () => normalizeSurvivalPivotPayload({ headline: 'Incomplete' }, 'Broken'),
    MalformedPivotError,
  );
  assert.throws(
    () => normalizeSurvivalPivotPayload(null, 'Broken'),
    MalformedPivotError,
  );
});

test('parseStoredState persists per-mission Panic Mode status, pivot plan, and checked fallback steps', () => {
  const missionId = DEMO_MISSIONS[0].id;
  const plan = getInstantDemoPivotPlan(DEMO_MISSIONS[0], 'API / Integration Failed');
  let panic = activatePanicMode('API / Integration Failed', plan);
  panic = toggleFallbackStep(panic, plan.fallbackSteps[0].id);

  const saved = {
    activeMissionId: missionId,
    activeTab: 'crisis',
    customMissions: [],
    scopeByMission: buildDefaultScopeMap(DEMO_MISSIONS),
    phasesByMission: buildDefaultPhasesMap(DEMO_MISSIONS),
    timersByMission: buildDefaultTimersMap(DEMO_MISSIONS, 1000),
    panicByMission: {
      [missionId]: panic,
    },
  };

  const restored = parseStoredState(
    JSON.stringify(saved),
    DEMO_MISSIONS.map((m) => m.id),
    DEMO_MISSIONS[0].id,
    buildDefaultScopeMap(DEMO_MISSIONS),
    buildDefaultPhasesMap(DEMO_MISSIONS),
    buildDefaultTimersMap(DEMO_MISSIONS, 1000),
  );

  assert.equal(restored.panicByMission[missionId]?.isActive, true);
  assert.equal(
    restored.panicByMission[missionId]?.selectedCrisis,
    'API / Integration Failed',
  );
  assert.equal(
    restored.panicByMission[missionId]?.pivotPlan?.fallbackSteps[0].done,
    true,
  );
});
