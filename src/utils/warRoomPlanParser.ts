import type {
  DemoMission,
  MissionDraftTeammate,
  PhaseTask,
  ScopeItem,
  Teammate,
  TimelinePhase,
} from '../types/mission';

export interface WarRoomGenerateRequest {
  projectTitle: string;
  durationHours: number;
  concept: string;
  roster: MissionDraftTeammate[];
}

export interface RawGeneratedScopeItem {
  title?: unknown;
  description?: unknown;
  ownerName?: unknown;
  estimatedHours?: unknown;
  stretchGate?: unknown;
  trapReason?: unknown;
}

export interface RawGeneratedPhaseTask {
  teammateName?: unknown;
  title?: unknown;
  deliverable?: unknown;
  hoursLabel?: unknown;
}

export interface RawGeneratedPhase {
  name?: unknown;
  windowLabel?: unknown;
  objective?: unknown;
  tasks?: unknown;
}

export interface RawGeneratedRosterRole {
  name?: unknown;
  roleFocus?: unknown;
}

export interface RawGeneratedWarRoomPayload {
  title?: unknown;
  shortLabel?: unknown;
  tagline?: unknown;
  problemSummary?: unknown;
  demoGoal?: unknown;
  rosterRoles?: unknown;
  lockedMvp?: unknown;
  stretch?: unknown;
  killList?: unknown;
  phases?: unknown;
}

export class MalformedPlanError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MalformedPlanError';
  }
}

function asNonEmptyString(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export function buildInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function computePhaseWindows(durationHours: number): string[] {
  const total = Math.max(4, Math.round(durationHours));
  const p1End = Math.max(1, Math.round(total * 0.12));
  const p2End = Math.max(p1End + 1, Math.round(total * 0.58));
  const p3End = Math.max(p2End + 1, Math.round(total * 0.85));
  const pad = (h: number) => `H${String(h).padStart(2, '0')}`;
  return [
    `${pad(0)}–${pad(p1End)}`,
    `${pad(p1End)}–${pad(p2End)}`,
    `${pad(p2End)}–${pad(p3End)}`,
    `${pad(p3End)}–${pad(total)}`,
  ];
}

function slugifyId(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  return slug || 'member';
}

function resolveTeammateId(
  candidateName: string,
  roster: Teammate[],
  fallbackIndex: number,
): string {
  const lower = candidateName.trim().toLowerCase();
  if (lower) {
    const exact = roster.find((m) => m.name.toLowerCase() === lower);
    if (exact) return exact.id;

    const firstToken = lower.split(/\s+/)[0];
    const partial = roster.find(
      (m) =>
        m.name.toLowerCase().includes(lower) ||
        lower.includes(m.name.toLowerCase()) ||
        (firstToken.length >= 2 && m.name.toLowerCase().startsWith(firstToken)),
    );
    if (partial) return partial.id;
  }
  return roster[fallbackIndex % roster.length].id;
}

const DEFAULT_PHASE_NAMES = [
  'Align & Lock Scope',
  'Core Build',
  'Integration & Polish',
  'Demo & Pitch Freeze',
] as const;

export function normalizeGeneratedWarRoomPlan(
  raw: unknown,
  input: WarRoomGenerateRequest,
  options?: { missionId?: string; createdAt?: string },
): DemoMission {
  if (!raw || typeof raw !== 'object') {
    throw new MalformedPlanError(
      'The AI engine returned an unreadable response. Please retry generation.',
    );
  }

  const payload = raw as RawGeneratedWarRoomPayload;

  const validRosterInput = input.roster.filter(
    (m) => m.name.trim().length > 0 && m.skills.length > 0,
  );
  if (validRosterInput.length === 0) {
    throw new MalformedPlanError('At least one named teammate with skills is required.');
  }

  const rawRoles = Array.isArray(payload.rosterRoles)
    ? (payload.rosterRoles as RawGeneratedRosterRole[])
    : [];

  const roster: Teammate[] = validRosterInput.map((member, index) => {
    const cleanName = member.name.trim();
    const matchedRole = rawRoles.find(
      (r) =>
        typeof r?.name === 'string' &&
        r.name.trim().toLowerCase() === cleanName.toLowerCase(),
    );
    const aiRoleFocus = asNonEmptyString(matchedRole?.roleFocus);
    const defaultRoleFocus = member.skills.slice(0, 2).join(' & ');

    return {
      id: `${slugifyId(cleanName)}-${index + 1}`,
      name: cleanName,
      initials: buildInitials(cleanName),
      roleFocus: aiRoleFocus || defaultRoleFocus,
      skills: member.skills.map((s) => s.trim()).filter(Boolean),
    };
  });

  const durationHours = Math.max(1, Math.min(72, Math.round(input.durationHours)));
  const missionId =
    options?.missionId ?? `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const createdAt = options?.createdAt ?? new Date().toISOString();

  const userTitle = input.projectTitle.trim();
  const aiTitle = asNonEmptyString(payload.title);
  const title = userTitle || aiTitle || `${durationHours}h Custom Hackathon Sprint`;

  const rawShortLabel = asNonEmptyString(payload.shortLabel);
  const shortLabel =
    rawShortLabel ||
    (title.length <= 34 ? title : `${durationHours}h ${title.slice(0, 26).trim()}…`);

  const tagline =
    asNonEmptyString(payload.tagline) ||
    `${durationHours}h tailored sprint for ${roster.length}-person crew`;
  const problemSummary =
    asNonEmptyString(payload.problemSummary) || input.concept.trim();
  const demoGoal =
    asNonEmptyString(payload.demoGoal) ||
    'Ship one reliable, judge-clickable core workflow with a recorded backup reel before freeze.';

  const rawLocked = Array.isArray(payload.lockedMvp)
    ? (payload.lockedMvp as RawGeneratedScopeItem[])
    : [];
  const rawStretch = Array.isArray(payload.stretch)
    ? (payload.stretch as RawGeneratedScopeItem[])
    : [];
  const rawKill = Array.isArray(payload.killList)
    ? (payload.killList as RawGeneratedScopeItem[])
    : [];

  const lockedItems: ScopeItem[] = rawLocked
    .map((item, idx): ScopeItem | null => {
      const itemTitle = asNonEmptyString(item?.title);
      if (!itemTitle) return null;
      return {
        id: `${missionId}-mvp-${idx + 1}`,
        bucket: 'locked',
        title: itemTitle,
        description:
          asNonEmptyString(item?.description) ||
          'Core deliverable required for the live judge walkthrough.',
        ownerName:
          asNonEmptyString(item?.ownerName) || roster[idx % roster.length].name,
        estimatedHours: asNonEmptyString(item?.estimatedHours) || '2.0h',
        done: false,
      };
    })
    .filter((item): item is ScopeItem => item !== null)
    .slice(0, 6);

  const stretchItems: ScopeItem[] = rawStretch
    .map((item, idx): ScopeItem | null => {
      const itemTitle = asNonEmptyString(item?.title);
      if (!itemTitle) return null;
      return {
        id: `${missionId}-str-${idx + 1}`,
        bucket: 'stretch',
        title: itemTitle,
        description:
          asNonEmptyString(item?.description) ||
          'Optional polish strictly gated behind a working Locked MVP.',
        ownerName:
          asNonEmptyString(item?.ownerName) || roster[idx % roster.length].name,
        estimatedHours: asNonEmptyString(item?.estimatedHours) || '1.5h',
        stretchGate:
          asNonEmptyString(item?.stretchGate) ||
          'Only start after Locked MVP works end-to-end.',
        done: false,
      };
    })
    .filter((item): item is ScopeItem => item !== null)
    .slice(0, 4);

  const killItems: ScopeItem[] = rawKill
    .map((item, idx): ScopeItem | null => {
      const itemTitle = asNonEmptyString(item?.title);
      if (!itemTitle) return null;
      return {
        id: `${missionId}-kill-${idx + 1}`,
        bucket: 'kill',
        title: itemTitle,
        description:
          asNonEmptyString(item?.description) ||
          'High-risk feature cut upfront to protect the demo deadline.',
        ownerName: 'Cut',
        estimatedHours: asNonEmptyString(item?.estimatedHours) || 'Saved 4h',
        trapReason:
          asNonEmptyString(item?.trapReason) ||
          'Burns hours on integration bugs judges never reward in a 3-minute pitch.',
        done: false,
      };
    })
    .filter((item): item is ScopeItem => item !== null)
    .slice(0, 5);

  if (lockedItems.length < 2 || killItems.length < 2) {
    throw new MalformedPlanError(
      'Generated plan was missing core Locked MVP or Kill-List items. Please retry.',
    );
  }

  const rawPhases = Array.isArray(payload.phases)
    ? (payload.phases as RawGeneratedPhase[])
    : [];
  if (rawPhases.length < 3) {
    throw new MalformedPlanError(
      'Generated plan did not include a full time-boxed phase schedule. Please retry.',
    );
  }

  const fallbackWindows = computePhaseWindows(durationHours);

  const phases: TimelinePhase[] = rawPhases.slice(0, 4).map((phase, pIdx) => {
    const order = pIdx + 1;
    const windowLabel =
      asNonEmptyString(phase?.windowLabel) || fallbackWindows[pIdx] || fallbackWindows[3];
    const phaseName =
      asNonEmptyString(phase?.name) || DEFAULT_PHASE_NAMES[pIdx] || `Phase ${order}`;
    const objective =
      asNonEmptyString(phase?.objective) ||
      'Execute parallel deliverables toward the demo deadline.';

    const rawTasks = Array.isArray(phase?.tasks)
      ? (phase.tasks as RawGeneratedPhaseTask[])
      : [];

    const tasks: PhaseTask[] = rawTasks
      .map((task, tIdx): PhaseTask | null => {
        const taskTitle = asNonEmptyString(task?.title);
        if (!taskTitle) return null;
        const teammateName = asNonEmptyString(task?.teammateName);
        const teammateId = resolveTeammateId(teammateName, roster, tIdx);
        return {
          id: `${missionId}-p${order}-t${tIdx + 1}`,
          teammateId,
          title: taskTitle,
          deliverable:
            asNonEmptyString(task?.deliverable) ||
            'Verified handoff ready for the next phase.',
          hoursLabel: asNonEmptyString(task?.hoursLabel) || windowLabel,
          done: false,
        };
      })
      .filter((t): t is PhaseTask => t !== null);

    return {
      id: `${missionId}-p${order}`,
      order,
      name: phaseName,
      windowLabel,
      objective,
      tasks,
    };
  });

  const totalPhaseTasks = phases.reduce((acc, p) => acc + p.tasks.length, 0);
  if (totalPhaseTasks === 0) {
    throw new MalformedPlanError(
      'Generated timeline contained no teammate tasks. Please retry.',
    );
  }

  return {
    id: missionId,
    shortLabel,
    title,
    tagline,
    durationHours,
    eventFormat: `${durationHours}-Hour Custom Sprint · ${roster.length}-Person Crew`,
    problemSummary,
    demoGoal,
    roster,
    scopeItems: [...lockedItems, ...stretchItems, ...killItems],
    phases,
    isCustom: true,
    createdAt,
  };
}
