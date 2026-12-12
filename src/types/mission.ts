export type WorkspaceTab = 'scope' | 'timeline' | 'setup' | 'crisis';

export type ScopeBucket = 'locked' | 'stretch' | 'kill';

export type ReadinessLevel = 'healthy' | 'caution' | 'low';

export type TimerUrgency = 'normal' | 'caution' | 'critical';

export interface Teammate {
  id: string;
  name: string;
  initials: string;
  roleFocus: string;
  skills: string[];
}

export interface ScopeItem {
  id: string;
  bucket: ScopeBucket;
  title: string;
  description: string;
  ownerName: string;
  estimatedHours: string;
  done?: boolean;
  trapReason?: string;
  stretchGate?: string;
}

export interface PhaseTask {
  id: string;
  teammateId: string;
  title: string;
  deliverable: string;
  hoursLabel: string;
  done?: boolean;
}

export interface TimelinePhase {
  id: string;
  order: number;
  name: string;
  windowLabel: string;
  objective: string;
  tasks: PhaseTask[];
}

export interface MissionTimerState {
  remainingSeconds: number;
  isRunning: boolean;
  lastUpdatedAt: number;
}

export interface DemoMission {
  id: string;
  shortLabel: string;
  title: string;
  tagline: string;
  durationHours: number;
  eventFormat: string;
  problemSummary: string;
  demoGoal: string;
  roster: Teammate[];
  scopeItems: ScopeItem[];
  phases: TimelinePhase[];
}

export interface ShipReadiness {
  doneCount: number;
  totalCount: number;
  percentage: number;
  level: ReadinessLevel;
  label: string;
}

export interface PersistedStage1State {
  activeMissionId: string;
  activeTab: WorkspaceTab;
  scopeByMission: Record<string, ScopeItem[]>;
  phasesByMission: Record<string, TimelinePhase[]>;
  timersByMission: Record<string, MissionTimerState>;
}
