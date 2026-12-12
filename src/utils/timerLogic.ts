import type { MissionTimerState, TimerUrgency } from '../types/mission';

export const FOUR_HOURS_SECONDS = 4 * 3600;
export const TWO_HOURS_SECONDS = 2 * 3600;
export const MAX_TIMER_HOURS = 99;

export function createDefaultTimerState(
  durationHours: number,
  nowMs: number = Date.now(),
): MissionTimerState {
  const safeHours = Math.max(0, Math.min(MAX_TIMER_HOURS, durationHours));
  return {
    remainingSeconds: Math.round(safeHours * 3600),
    isRunning: safeHours > 0,
    lastUpdatedAt: nowMs,
  };
}

export function getLiveRemainingSeconds(
  timer: MissionTimerState,
  nowMs: number = Date.now(),
): number {
  const base = Math.max(0, Math.floor(timer.remainingSeconds));
  if (!timer.isRunning) {
    return base;
  }
  const elapsedSeconds = Math.max(0, Math.floor((nowMs - timer.lastUpdatedAt) / 1000));
  return Math.max(0, base - elapsedSeconds);
}

export function formatSecondsHMS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;

  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0'),
  ].join(':');
}

export function getTimerUrgency(remainingSeconds: number): TimerUrgency {
  const clamped = Math.max(0, Math.floor(remainingSeconds));
  if (clamped < TWO_HOURS_SECONDS) {
    return 'critical';
  }
  if (clamped < FOUR_HOURS_SECONDS) {
    return 'caution';
  }
  return 'normal';
}

export function toggleTimerRunning(
  timer: MissionTimerState,
  nowMs: number = Date.now(),
): MissionTimerState {
  const live = getLiveRemainingSeconds(timer, nowMs);
  if (timer.isRunning) {
    return {
      remainingSeconds: live,
      isRunning: false,
      lastUpdatedAt: nowMs,
    };
  }
  return {
    remainingSeconds: live,
    isRunning: live > 0,
    lastUpdatedAt: nowMs,
  };
}

export function adjustTimerBySeconds(
  timer: MissionTimerState,
  deltaSeconds: number,
  nowMs: number = Date.now(),
): MissionTimerState {
  const live = getLiveRemainingSeconds(timer, nowMs);
  const maxSeconds = MAX_TIMER_HOURS * 3600;
  const next = Math.max(0, Math.min(maxSeconds, Math.round(live + deltaSeconds)));

  return {
    remainingSeconds: next,
    isRunning: next === 0 ? false : timer.isRunning,
    lastUpdatedAt: nowMs,
  };
}

export function setTimerRemainingHours(
  timer: MissionTimerState,
  hours: number,
  nowMs: number = Date.now(),
): MissionTimerState {
  if (!Number.isFinite(hours)) {
    return timer;
  }
  const clampedHours = Math.max(0, Math.min(MAX_TIMER_HOURS, hours));
  const nextSeconds = Math.round(clampedHours * 3600);

  return {
    remainingSeconds: nextSeconds,
    isRunning: nextSeconds === 0 ? false : timer.isRunning,
    lastUpdatedAt: nowMs,
  };
}

export function resetTimerToMissionDuration(
  durationHours: number,
  nowMs: number = Date.now(),
): MissionTimerState {
  return createDefaultTimerState(durationHours, nowMs);
}
