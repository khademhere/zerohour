import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { DemoMission } from '../src/types/mission.ts';
import {
  MalformedPlanError,
  computePhaseWindows,
  normalizeGeneratedWarRoomPlan,
  type WarRoomGenerateRequest,
} from '../src/utils/warRoomPlanParser.ts';

const WAR_ROOM_MODEL = 'gemini-4-hydrogen';

const WAR_ROOM_SYSTEM_INSTRUCTION = `You are ZeroHour, a blunt, veteran hackathon mentor and war-room scope commander.
Your job is to size a hackathon project ruthlessly to the team's EXACT remaining hours, concept, and honest teammate skill tags so they actually ship a live clickable demo before judging.

CRITICAL RULES:
1. Never inflate scope. If a team has <= 12 hours or mostly non-coders, keep the Locked MVP laser-focused on 1 core clickable flow, seeded sample data, or guided prototype.
2. Locked MVP: Generate 4 to 6 concrete, demoable deliverables sized honestly for the exact hours and team skills.
3. Stretch: Generate 2 to 4 optional upgrades strictly gated behind a finished Locked MVP.
4. Kill-List: Generate 3 to 5 specific features tailored directly to the user's submitted concept that routinely trap student hackathon teams (e.g., custom auth/OAuth, production database migrations, real-time external API integrations, hardware Bluetooth pairing, complex ML training). Give each a blunt, practical 1-sentence trapReason explaining why cutting it saves the demo.
5. Phases: Divide the exact duration from H00 to the final hour into 4 chronological phases:
   - Phase 1: Align & Lock Scope
   - Phase 2: Core Build
   - Phase 3: Integration & Polish
   - Phase 4: Demo & Pitch Freeze
6. Skill-Matched Parallel Tasks: Inside EVERY phase, assign concrete parallel tasks strictly using the EXACT teammate names provided in the roster.
   - Non-coders (e.g., UI / Canva, Pitching & Research, Video Editing, Figma, Research) MUST receive high-impact parallel work: clickable mockups, curated sample datasets, pitch slides, judge Q&A prep, UI copy/layout specs, and recording a 90-second backup walkthrough video. NEVER assign them backend servers, database schemas, or complex coding.
   - Coders receive focused, realistic build deliverables matched to their stated level (e.g. Basic C/Python vs Backend / APIs).
7. Keep all text concise, practical, direct, and free of filler or fluff.`;

const WAR_ROOM_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  required: [
    'title',
    'shortLabel',
    'tagline',
    'problemSummary',
    'demoGoal',
    'rosterRoles',
    'lockedMvp',
    'stretch',
    'killList',
    'phases',
  ],
  properties: {
    title: {
      type: Type.STRING,
      description: 'Sharp project title (use user title if supplied, or punchy generated name).',
    },
    shortLabel: {
      type: Type.STRING,
      description: 'Compact switcher label under 32 chars, e.g. "24h CampusQueue".',
    },
    tagline: {
      type: Type.STRING,
      description: 'Single crisp line summarizing the working demo.',
    },
    problemSummary: {
      type: Type.STRING,
      description: '1 to 2 blunt sentences defining the user problem and demo approach.',
    },
    demoGoal: {
      type: Type.STRING,
      description: 'Concrete 1-sentence outcome judges will click through live.',
    },
    rosterRoles: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['name', 'roleFocus'],
        properties: {
          name: { type: Type.STRING },
          roleFocus: {
            type: Type.STRING,
            description: 'Short 2-4 word role focus matched honestly to their skills.',
          },
        },
      },
    },
    lockedMvp: {
      type: Type.ARRAY,
      description: '4 to 6 concrete, demoable core deliverables.',
      items: {
        type: Type.OBJECT,
        required: ['title', 'description', 'ownerName', 'estimatedHours'],
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          ownerName: { type: Type.STRING },
          estimatedHours: {
            type: Type.STRING,
            description: 'Concise estimate like "2.5h" or "3.0h".',
          },
        },
      },
    },
    stretch: {
      type: Type.ARRAY,
      description: '2 to 4 optional upgrades only if MVP finishes early.',
      items: {
        type: Type.OBJECT,
        required: ['title', 'description', 'ownerName', 'estimatedHours', 'stretchGate'],
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          ownerName: { type: Type.STRING },
          estimatedHours: { type: Type.STRING },
          stretchGate: {
            type: Type.STRING,
            description: 'Blunt gate condition before starting.',
          },
        },
      },
    },
    killList: {
      type: Type.ARRAY,
      description: '3 to 5 specific time-trap features tailored to this concept.',
      items: {
        type: Type.OBJECT,
        required: ['title', 'description', 'estimatedHours', 'trapReason'],
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          estimatedHours: {
            type: Type.STRING,
            description: 'Hours saved, e.g. "Saved 6h".',
          },
          trapReason: {
            type: Type.STRING,
            description: 'Blunt one-sentence warning explaining why this traps hackathon teams.',
          },
        },
      },
    },
    phases: {
      type: Type.ARRAY,
      description: 'Exactly 4 chronological time-boxed phases spanning H00 to final hour.',
      items: {
        type: Type.OBJECT,
        required: ['name', 'windowLabel', 'objective', 'tasks'],
        properties: {
          name: { type: Type.STRING },
          windowLabel: {
            type: Type.STRING,
            description: 'Monospaced range like "H00–H03".',
          },
          objective: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ['teammateName', 'title', 'deliverable', 'hoursLabel'],
              properties: {
                teammateName: {
                  type: Type.STRING,
                  description: 'Exact name from the submitted roster.',
                },
                title: { type: Type.STRING },
                deliverable: { type: Type.STRING },
                hoursLabel: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  },
};

export class ServerApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ServerApiError';
    this.status = status;
    this.code = code;
  }
}

export function validateGenerateBody(body: unknown): WarRoomGenerateRequest {
  if (!body || typeof body !== 'object') {
    throw new ServerApiError('Invalid request payload.', 400, 'BAD_REQUEST');
  }
  const raw = body as Record<string, unknown>;
  const projectTitle = typeof raw.projectTitle === 'string' ? raw.projectTitle.trim() : '';
  const concept = typeof raw.concept === 'string' ? raw.concept.trim() : '';
  const durationHours =
    typeof raw.durationHours === 'number'
      ? raw.durationHours
      : typeof raw.durationHours === 'string'
        ? Number(raw.durationHours)
        : NaN;

  if (concept.length < 20) {
    throw new ServerApiError(
      'Project concept must be at least 20 characters.',
      400,
      'INVALID_CONCEPT',
    );
  }
  if (!Number.isFinite(durationHours) || durationHours < 1 || durationHours > 72) {
    throw new ServerApiError(
      'Duration must be between 1 and 72 hours.',
      400,
      'INVALID_DURATION',
    );
  }

  const rawRoster = Array.isArray(raw.roster) ? raw.roster : [];
  const roster = rawRoster
    .filter(
      (m): m is { id: string; name: string; skills: string[] } =>
        Boolean(m) &&
        typeof m === 'object' &&
        typeof (m as Record<string, unknown>).name === 'string' &&
        ((m as Record<string, unknown>).name as string).trim().length > 0 &&
        Array.isArray((m as Record<string, unknown>).skills) &&
        ((m as Record<string, unknown>).skills as unknown[]).some(
          (s) => typeof s === 'string' && s.trim().length > 0,
        ),
    )
    .slice(0, 6)
    .map((m, idx) => ({
      id: typeof m.id === 'string' && m.id ? m.id : `tm-${idx + 1}`,
      name: m.name.trim(),
      skills: m.skills
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim()),
    }));

  if (roster.length === 0) {
    throw new ServerApiError(
      'At least one named teammate with at least one skill tag is required.',
      400,
      'INVALID_ROSTER',
    );
  }

  return {
    projectTitle,
    durationHours: Math.round(durationHours),
    concept,
    roster,
  };
}

function classifyGeminiError(err: unknown): ServerApiError {
  if (err instanceof ServerApiError) {
    return err;
  }
  if (err instanceof MalformedPlanError) {
    return new ServerApiError(err.message, 502, 'MALFORMED_PLAN');
  }

  const message =
    err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const statusMatch =
    typeof (err as { status?: unknown })?.status === 'number'
      ? (err as { status: number }).status
      : null;

  if (
    statusMatch === 429 ||
    /RESOURCE_EXHAUSTED|429|quota|rate limit/i.test(message)
  ) {
    return new ServerApiError(
      'Gemini Free-Tier rate limit or quota cap reached. Wait a moment and click Retry Generation, or load an instant demo right now.',
      429,
      'RATE_LIMITED',
    );
  }

  if (
    statusMatch === 401 ||
    statusMatch === 403 ||
    /API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(message)
  ) {
    return new ServerApiError(
      'Gemini API credentials were rejected. Check your API key in Settings > Secrets, or switch to an instant preloaded demo.',
      403,
      'AUTH_ERROR',
    );
  }

  return new ServerApiError(
    'Unable to complete the Gemini Flash war-room plan right now. Click Retry Generation or load an instant demo instead.',
    502,
    'UPSTREAM_ERROR',
  );
}

export async function generateWarRoomPlanFromGemini(
  input: WarRoomGenerateRequest,
): Promise<DemoMission> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new ServerApiError(
      'Gemini API key is not configured in Settings > Secrets. Add a valid key or load an instant preloaded demo.',
      503,
      'MISSING_API_KEY',
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const phaseWindows = computePhaseWindows(input.durationHours);
  const rosterSummary = input.roster
    .map((m, idx) => `${idx + 1}. ${m.name} — Skills: ${m.skills.join(', ')}`)
    .join('\n');

  const userPrompt = [
    `Hackathon Remaining Duration: ${input.durationHours} hours`,
    `Preferred Project Title: ${input.projectTitle || '(Auto-generate a sharp, punchy hackathon title)'}`,
    `Project Concept & Goal:\n${input.concept}`,
    `Team Roster (assign tasks ONLY to these exact names, matched strictly to their honest skills):\n${rosterSummary}`,
    `Use these 4 chronological phase windows from H00 to H${String(input.durationHours).padStart(2, '0')}: ${phaseWindows.join(', ')}.`,
    `Give every teammate at least one concrete, skill-matched task in every phase.`,
  ].join('\n\n');

  try {
    const response = await ai.models.generateContent({
      model: WAR_ROOM_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction: WAR_ROOM_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: WAR_ROOM_RESPONSE_SCHEMA,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new MalformedPlanError(
        'Gemini Flash returned an empty response. Click Retry Generation.',
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      throw new MalformedPlanError(
        'Gemini Flash returned malformed JSON. Click Retry Generation.',
      );
    }

    return normalizeGeneratedWarRoomPlan(parsedJson, input);
  } catch (err) {
    throw classifyGeminiError(err);
  }
}
