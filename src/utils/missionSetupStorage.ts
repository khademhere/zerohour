import type { MissionSetupDraft } from '../types/mission';
import {
  createDefaultMissionDraft,
  parseStoredMissionDraft,
} from './missionSetupLogic';

export const MISSION_DRAFT_STORAGE_KEY = 'zerohour_mission_setup_draft_v1';

export function loadMissionSetupDraft(): MissionSetupDraft {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultMissionDraft();
    }
    const raw = window.localStorage.getItem(MISSION_DRAFT_STORAGE_KEY);
    return parseStoredMissionDraft(raw);
  } catch {
    return createDefaultMissionDraft();
  }
}

export function saveMissionSetupDraft(draft: MissionSetupDraft): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(MISSION_DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or restricted-mode errors cleanly.
  }
}
