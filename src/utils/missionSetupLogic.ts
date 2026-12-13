import type {
  BalanceTone,
  MissionDraftTeammate,
  MissionSetupDraft,
  MissionSetupValidationErrors,
  SkillMixSummary,
  TeamBalanceAssessment,
  ValidatedMissionBrief,
} from '../types/mission';

export const PRESET_SKILL_TAGS = [
  'Basic C/Python',
  'Frontend / No-Code',
  'Backend / APIs',
  'Data / AI',
  'UI / Canva',
  'Video Editing',
  'Pitching & Research',
] as const;

export const DURATION_PRESETS = [12, 24, 36, 48] as const;
export const MAX_ROSTER_SIZE = 6;
export const MIN_ROSTER_SIZE = 1;
export const MIN_DURATION_HOURS = 1;
export const MAX_DURATION_HOURS = 72;
export const MIN_CONCEPT_LENGTH = 20;

const CODING_KEYWORDS = [
  'c/python',
  'python',
  'frontend',
  'no-code',
  'backend',
  'api',
  'data',
  'ai',
  'react',
  'javascript',
  'typescript',
  'node',
  'sql',
  'java',
  'c++',
  'swift',
  'flutter',
  'arduino',
  'hardware',
  'ml',
  'code',
  'dev',
  'engineer',
  'mobile',
  'web',
];

const DESIGN_KEYWORDS = [
  'ui',
  'ux',
  'canva',
  'figma',
  'design',
  'prototype',
  'wireframe',
  'brand',
  'css',
  'visual',
];

const PITCH_KEYWORDS = [
  'pitch',
  'research',
  'video',
  'editing',
  'deck',
  'slides',
  'story',
  'pm',
  'product',
  'qa',
  'demo',
  'writing',
  'marketing',
];

export function createDefaultMissionDraft(): MissionSetupDraft {
  return {
    projectTitle: '',
    durationHours: '24',
    concept: '',
    roster: [
      { id: 'draft-tm-1', name: '', skills: [] },
      { id: 'draft-tm-2', name: '', skills: [] },
    ],
  };
}

export function createExampleMissionDraft(): MissionSetupDraft {
  return {
    projectTitle: 'CampusQueue — Dining & Lab Wait-Time Radar',
    durationHours: '24',
    concept:
      'Students waste 20+ minutes walking across campus to find packed dining halls and full study rooms. We want to build a mobile-friendly live crowd pulse board where students tap 1-click busyness updates and see the quietest nearby spot in under 5 seconds during the judge demo.',
    roster: [
      {
        id: 'draft-tm-1',
        name: 'Alex',
        skills: ['Frontend / No-Code', 'Basic C/Python'],
      },
      {
        id: 'draft-tm-2',
        name: 'Sam',
        skills: ['UI / Canva', 'Figma'],
      },
      {
        id: 'draft-tm-3',
        name: 'Jordan',
        skills: ['Pitching & Research', 'Video Editing'],
      },
    ],
  };
}

export function parseDurationHours(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return null;
  return parsed;
}

export function addDraftTeammate(
  roster: MissionDraftTeammate[],
  nextId?: string,
): MissionDraftTeammate[] {
  if (roster.length >= MAX_ROSTER_SIZE) {
    return roster;
  }
  const id = nextId ?? `draft-tm-${Date.now()}-${roster.length + 1}`;
  return [...roster, { id, name: '', skills: [] }];
}

export function removeDraftTeammate(
  roster: MissionDraftTeammate[],
  teammateId: string,
): MissionDraftTeammate[] {
  if (roster.length <= MIN_ROSTER_SIZE) {
    return roster;
  }
  const filtered = roster.filter((member) => member.id !== teammateId);
  return filtered.length >= MIN_ROSTER_SIZE ? filtered : roster;
}

export function updateDraftTeammateName(
  roster: MissionDraftTeammate[],
  teammateId: string,
  name: string,
): MissionDraftTeammate[] {
  return roster.map((member) =>
    member.id === teammateId ? { ...member, name } : member,
  );
}

export function toggleDraftTeammateSkill(
  roster: MissionDraftTeammate[],
  teammateId: string,
  skill: string,
): MissionDraftTeammate[] {
  const normalizedTarget = skill.trim().toLowerCase();
  return roster.map((member) => {
    if (member.id !== teammateId) return member;
    const exists = member.skills.some((s) => s.toLowerCase() === normalizedTarget);
    return {
      ...member,
      skills: exists
        ? member.skills.filter((s) => s.toLowerCase() !== normalizedTarget)
        : [...member.skills, skill.trim()],
    };
  });
}

export function addCustomSkillToTeammate(
  roster: MissionDraftTeammate[],
  teammateId: string,
  rawSkill: string,
): MissionDraftTeammate[] {
  const cleaned = rawSkill.trim().replace(/\s+/g, ' ');
  if (!cleaned) return roster;

  const normalized = cleaned.toLowerCase();
  return roster.map((member) => {
    if (member.id !== teammateId) return member;
    const duplicate = member.skills.some((s) => s.toLowerCase() === normalized);
    if (duplicate) return member;
    return {
      ...member,
      skills: [...member.skills, cleaned],
    };
  });
}

export function removeSkillFromTeammate(
  roster: MissionDraftTeammate[],
  teammateId: string,
  skill: string,
): MissionDraftTeammate[] {
  const normalized = skill.trim().toLowerCase();
  return roster.map((member) =>
    member.id === teammateId
      ? {
          ...member,
          skills: member.skills.filter((s) => s.toLowerCase() !== normalized),
        }
      : member,
  );
}

function classifySkill(skill: string): {
  isCoding: boolean;
  isDesign: boolean;
  isPitch: boolean;
} {
  const lower = skill.toLowerCase();
  const isCoding = CODING_KEYWORDS.some((kw) => lower.includes(kw));
  const isDesign = DESIGN_KEYWORDS.some((kw) => lower.includes(kw));
  const isPitch = PITCH_KEYWORDS.some((kw) => lower.includes(kw));
  return { isCoding, isDesign, isPitch };
}

export function analyzeTeamSkillBalance(
  draft: MissionSetupDraft,
): TeamBalanceAssessment {
  const presetSet = new Set<string>(PRESET_SKILL_TAGS.map((t) => t.toLowerCase()));
  const durationHours = parseDurationHours(draft.durationHours);

  let namedTeammates = 0;
  let skilledTeammates = 0;
  let codingCount = 0;
  let designCount = 0;
  let pitchCount = 0;
  let customSkillCount = 0;

  for (const member of draft.roster) {
    if (member.name.trim().length > 0) {
      namedTeammates += 1;
    }
    if (member.skills.length > 0) {
      skilledTeammates += 1;
    }

    let hasCoding = false;
    let hasDesign = false;
    let hasPitch = false;

    for (const skill of member.skills) {
      if (!presetSet.has(skill.toLowerCase())) {
        customSkillCount += 1;
      }
      const cls = classifySkill(skill);
      if (cls.isCoding) hasCoding = true;
      if (cls.isDesign) hasDesign = true;
      if (cls.isPitch) hasPitch = true;
    }

    if (hasCoding) codingCount += 1;
    if (hasDesign) designCount += 1;
    if (hasPitch) pitchCount += 1;
  }

  const mix: SkillMixSummary = {
    totalTeammates: draft.roster.length,
    namedTeammates,
    skilledTeammates,
    codingCount,
    designCount,
    pitchCount,
    customSkillCount,
    durationHours:
      durationHours !== null && durationHours > 0 ? durationHours : null,
  };

  const secondaryWarnings: string[] = [];
  const isUltraShort = mix.durationHours !== null && mix.durationHours <= 12;
  const isSolo = draft.roster.length === 1;

  if (skilledTeammates === 0) {
    if (isUltraShort) {
      secondaryWarnings.push(
        'Ultra-short sprint (<=12h) — plan for a single core screen and zero custom auth.',
      );
    }
    return {
      tone: 'neutral',
      headline: 'Awaiting Roster Skill Tags',
      detail:
        'Select honest skills for your teammates to evaluate scope risk and parallel workstream readiness.',
      secondaryWarnings,
      mix,
    };
  }

  let tone: BalanceTone = 'emerald';
  let headline = 'Balanced Crew Ready';
  let detail =
    'Balanced crew — parallel build + pitch/demo tracks ready.';

  if (codingCount === 0) {
    tone = 'amber';
    headline = 'Design & Pitch Heavy';
    detail =
      'Design & Pitch heavy — scope must lean on clickable prototypes, no-code flows, or guided mockups.';
    if (isUltraShort) {
      secondaryWarnings.push(
        'Ultra-short sprint — lock a single clickable demo path and skip custom backend logic.',
      );
    }
  } else if (isUltraShort) {
    tone = 'amber';
    headline = 'Ultra-Short Sprint Risk';
    detail =
      'Ultra-short sprint — plan for a single core screen and zero custom auth.';
    if (designCount === 0 && pitchCount === 0) {
      secondaryWarnings.push(
        'No dedicated pitch/UI tag — reserve the last 2 hours strictly for demo recording and slides.',
      );
    }
  } else if (designCount === 0 && pitchCount === 0) {
    tone = 'amber';
    headline = 'Code-Heavy Roster';
    detail =
      'All builders, no pitch/UI tag — assign a demo story owner early so judging slides are not improvised at hour 23.';
  } else if (isSolo) {
    tone = 'amber';
    headline = 'Solo Sprint Constraints';
    detail =
      'Solo builder — protect demo readiness by hard-cutting secondary views and recording a backup walkthrough early.';
  } else {
    tone = 'emerald';
    headline = 'Balanced Crew';
    detail =
      'Balanced crew — parallel build + pitch/demo tracks ready.';
  }

  return {
    tone,
    headline,
    detail,
    secondaryWarnings,
    mix,
  };
}

export function deriveAutoSuggestedTitle(concept: string): string {
  const cleaned = concept
    .trim()
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ');
  if (!cleaned) return 'Custom Hackathon Sprint';
  const words = cleaned.split(' ').slice(0, 4);
  const candidate = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return `${candidate} Sprint`;
}

export function validateMissionDraft(
  draft: MissionSetupDraft,
  nowIso?: string,
): {
  isValid: boolean;
  errors: MissionSetupValidationErrors;
  brief: ValidatedMissionBrief | null;
} {
  const errors: MissionSetupValidationErrors = {
    teammateErrors: {},
  };

  const trimmedConcept = draft.concept.trim();
  if (trimmedConcept.length === 0) {
    errors.concept =
      'Describe the problem you are solving and what judges should see working in the demo.';
  } else if (trimmedConcept.length < MIN_CONCEPT_LENGTH) {
    errors.concept = `Add a bit more context (${MIN_CONCEPT_LENGTH - trimmedConcept.length} more characters minimum) so scope cuts are realistic.`;
  }

  const parsedHours = parseDurationHours(draft.durationHours);
  if (parsedHours === null || parsedHours < MIN_DURATION_HOURS) {
    errors.durationHours = `Enter a valid remaining duration (${MIN_DURATION_HOURS} to ${MAX_DURATION_HOURS} hours).`;
  } else if (parsedHours > MAX_DURATION_HOURS) {
    errors.durationHours = `Keep sprint duration at or under ${MAX_DURATION_HOURS} hours.`;
  }

  const completeTeammates: MissionDraftTeammate[] = [];
  for (const member of draft.roster) {
    const hasName = member.name.trim().length > 0;
    const hasSkills = member.skills.length > 0;

    if (hasName && hasSkills) {
      completeTeammates.push({
        id: member.id,
        name: member.name.trim(),
        skills: [...member.skills],
      });
    } else if (hasName && !hasSkills) {
      errors.teammateErrors[member.id] = `Select at least one skill for ${member.name.trim()}.`;
    } else if (!hasName && hasSkills) {
      errors.teammateErrors[member.id] = 'Enter a teammate name for these selected skills.';
    }
  }

  if (completeTeammates.length === 0) {
    errors.roster =
      'Add at least one teammate with both a name and at least one selected skill tag.';
  }

  const hasTeammateFieldErrors = Object.keys(errors.teammateErrors).length > 0;
  const isValid =
    !errors.concept &&
    !errors.durationHours &&
    !errors.roster &&
    !hasTeammateFieldErrors;

  if (!isValid || parsedHours === null) {
    return { isValid: false, errors, brief: null };
  }

  const trimmedTitle = draft.projectTitle.trim();
  const isAutoSuggestedTitle = trimmedTitle.length === 0;
  const resolvedTitle = isAutoSuggestedTitle
    ? deriveAutoSuggestedTitle(trimmedConcept)
    : trimmedTitle;

  const normalizedDraftForBalance: MissionSetupDraft = {
    projectTitle: resolvedTitle,
    durationHours: String(parsedHours),
    concept: trimmedConcept,
    roster: completeTeammates,
  };

  return {
    isValid: true,
    errors,
    brief: {
      resolvedTitle,
      isAutoSuggestedTitle,
      durationHours: parsedHours,
      concept: trimmedConcept,
      roster: completeTeammates,
      balance: analyzeTeamSkillBalance(normalizedDraftForBalance),
      validatedAt: nowIso ?? new Date().toISOString(),
    },
  };
}

export function parseStoredMissionDraft(raw: string | null): MissionSetupDraft {
  const fallback = createDefaultMissionDraft();
  if (!raw) return fallback;

  try {
    const parsed = JSON.parse(raw) as Partial<MissionSetupDraft>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const projectTitle =
      typeof parsed.projectTitle === 'string' ? parsed.projectTitle : '';
    const durationHours =
      typeof parsed.durationHours === 'string'
        ? parsed.durationHours
        : typeof parsed.durationHours === 'number'
          ? String(parsed.durationHours)
          : fallback.durationHours;
    const concept = typeof parsed.concept === 'string' ? parsed.concept : '';

    const rawRoster = Array.isArray(parsed.roster) ? parsed.roster : [];
    const validRoster: MissionDraftTeammate[] = rawRoster
      .filter(
        (m): m is MissionDraftTeammate =>
          Boolean(m) &&
          typeof m === 'object' &&
          typeof m.id === 'string' &&
          typeof m.name === 'string' &&
          Array.isArray(m.skills),
      )
      .slice(0, MAX_ROSTER_SIZE)
      .map((m) => ({
        id: m.id,
        name: m.name,
        skills: m.skills
          .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
          .map((s) => s.trim()),
      }));

    return {
      projectTitle,
      durationHours,
      concept,
      roster: validRoster.length >= MIN_ROSTER_SIZE ? validRoster : fallback.roster,
    };
  } catch {
    return fallback;
  }
}
