import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adjustTimerBySeconds,
  createDefaultTimerState,
  formatSecondsHMS,
  getLiveRemainingSeconds,
  getTimerUrgency,
  resetTimerToMissionDuration,
  setTimerRemainingHours,
  toggleTimerRunning,
} from './timerLogic';

test('formatSecondsHMS renders HH:MM:SS cleanly and clamps negative values to 00:00:00', () => {
  assert.equal(formatSecondsHMS(24 * 3600), '24:00:00');
  assert.equal(formatSecondsHMS(3 * 3600 + 59 * 60 + 59), '03:59:59');
  assert.equal(formatSecondsHMS(0), '00:00:00');
  assert.equal(formatSecondsHMS(-42), '00:00:00');
});

test('getLiveRemainingSeconds tracks elapsed time accurately when running and freezes when paused', () => {
  const start = 1_700_000_000_000;
  const running = createDefaultTimerState(24, start);
  assert.equal(getLiveRemainingSeconds(running, start + 5_000), 24 * 3600 - 5);

  const paused = toggleTimerRunning(running, start + 10_000);
  assert.equal(paused.isRunning, false);
  assert.equal(paused.remainingSeconds, 24 * 3600 - 10);
  // Time passes while paused -> remaining stays frozen
  assert.equal(getLiveRemainingSeconds(paused, start + 120_000), 24 * 3600 - 10);

  // Resume and let 4 more seconds pass
  const resumed = toggleTimerRunning(paused, start + 120_000);
  assert.equal(resumed.isRunning, true);
  assert.equal(getLiveRemainingSeconds(resumed, start + 124_000), 24 * 3600 - 14);
});

test('getLiveRemainingSeconds never goes negative when clock expires', () => {
  const start = 1_700_000_000_000;
  const nearlyDone = { remainingSeconds: 10, isRunning: true, lastUpdatedAt: start };
  assert.equal(getLiveRemainingSeconds(nearlyDone, start + 60_000), 0);
  assert.equal(formatSecondsHMS(getLiveRemainingSeconds(nearlyDone, start + 60_000)), '00:00:00');
});

test('getTimerUrgency classifies normal (>=4h), caution (<4h), and critical (<2h)', () => {
  assert.equal(getTimerUrgency(4 * 3600), 'normal');
  assert.equal(getTimerUrgency(24 * 3600), 'normal');
  assert.equal(getTimerUrgency(4 * 3600 - 1), 'caution');
  assert.equal(getTimerUrgency(2 * 3600), 'caution');
  assert.equal(getTimerUrgency(2 * 3600 - 1), 'critical');
  assert.equal(getTimerUrgency(0), 'critical');
});

test('adjustTimerBySeconds, setTimerRemainingHours, and reset work deterministically', () => {
  const t0 = 1_700_000_000_000;
  const initial = createDefaultTimerState(12, t0);

  const minusOneHour = adjustTimerBySeconds(initial, -3600, t0);
  assert.equal(minusOneHour.remainingSeconds, 11 * 3600);

  const setAmber = setTimerRemainingHours(minusOneHour, 3.5, t0);
  assert.equal(formatSecondsHMS(setAmber.remainingSeconds), '03:30:00');
  assert.equal(getTimerUrgency(setAmber.remainingSeconds), 'caution');

  const setZero = setTimerRemainingHours(setAmber, 0, t0);
  assert.equal(setZero.remainingSeconds, 0);
  assert.equal(setZero.isRunning, false);

  const reset = resetTimerToMissionDuration(12, t0 + 5000);
  assert.equal(reset.remainingSeconds, 12 * 3600);
  assert.equal(reset.isRunning, true);
});
