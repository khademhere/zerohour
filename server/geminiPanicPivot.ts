import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { SurvivalPivotPlan } from '../src/types/mission.ts';
import {
  MalformedPivotError,
  normalizeSurvivalPivotPayload,
} from '../src/utils/panicLogic.ts';
import { ServerApiError } from './geminiWarRoom.ts';

const PIVOT_MODEL = 'gemini-3.5-flash-lite';

export interface PanicPivotRequest {
  projectTitle: string;
  concept: string;
  remainingTimeLabel: string;
  completedMvp: string[];
  unfinishedMvp: string[];
  roster: Array<{ name: string; skills: string[] }>;
  crisisSummary: string;
}

const PANIC_SYSTEM_INSTRUCTION = `You are ZeroHour's Emergency Hackathon Survival Commander.
A student hackathon team just hit a real crisis under a live countdown clock. Give them a blunt, calm, hyper-practical Survival Pivot Plan so they STILL walk onto the judging stage with a clickable, credible demo.

CRITICAL RULES:
1. Keep Live vs. Fake / Mock Cleanly:
   - keepLive (2 to 4 items): What is already working or essential to stay real on stage so the demo feels tangible.
   - mockCleanly (2 to 4 items): What to immediately stub, hardcode, or freeze right now to stop bleeding hours, with blunt 1-sentence reasoning.
2. Step-by-Step Fallback Demo Strategy (4 to 5 concrete steps):
   - Actionable, ordered checklist items matched to their exact teammate names & skills (e.g., hardcoding 1 happy-path flow, recording a 60-second backup screen walkthrough, putting one teammate strictly on slides & judge Q&A, freezing code 30 minutes early).
3. Judge-Proof Q&A Talking Points (3 to 4 pairs):
   - Realistic tough questions judges actually ask (e.g., "Why isn't the live API running?", "How would this scale?", "What broke or got cut?").
   - Calm, honest, credible answers explaining architecture trade-offs without sounding panicked or unprepared.
4. Keep every field crisp, scannable, and directly tailored to their project, remaining clock, completed vs unfinished MVP items, and crisis.`;

const PANIC_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  required: ['headline', 'keepLive', 'mockCleanly', 'fallbackSteps', 'judgeQA'],
  properties: {
    headline: {
      type: Type.STRING,
      description: 'Punchy 5-10 word emergency pivot directive.',
    },
    keepLive: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['feature', 'reason'],
        properties: {
          feature: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
      },
    },
    mockCleanly: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['feature', 'reason'],
        properties: {
          feature: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
      },
    },
    fallbackSteps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['title', 'detail', 'ownerHint'],
        properties: {
          title: { type: Type.STRING },
          detail: { type: Type.STRING },
          ownerHint: {
            type: Type.STRING,
            description: 'Exact teammate name from roster or "Whole Crew".',
          },
        },
      },
    },
    judgeQA: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['question', 'answer'],
        properties: {
          question: { type: Type.STRING },
          answer: { type: Type.STRING },
        },
      },
    },
  },
};

export function validatePanicPivotBody(body: unknown): PanicPivotRequest {
  if (!body || typeof body !== 'object') {
    throw new ServerApiError('Invalid crisis pivot request.', 400, 'BAD_REQUEST');
  }

  const raw = body as Record<string, unknown>;
  const projectTitle =
    typeof raw.projectTitle === 'string' && raw.projectTitle.trim().length > 0
      ? raw.projectTitle.trim()
      : 'Hackathon Project';
  const concept =
    typeof raw.concept === 'string' ? raw.concept.trim() : '';
  const remainingTimeLabel =
    typeof raw.remainingTimeLabel === 'string' && raw.remainingTimeLabel.trim().length > 0
      ? raw.remainingTimeLabel.trim()
      : '02:00:00';
  const crisisSummary =
    typeof raw.crisisSummary === 'string' ? raw.crisisSummary.trim() : '';

  if (crisisSummary.length < 3) {
    throw new ServerApiError(
      'Select a crisis preset or enter a brief description of what broke.',
      400,
      'INVALID_CRISIS',
    );
  }

  const completedMvp = Array.isArray(raw.completedMvp)
    ? raw.completedMvp.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    : [];
  const unfinishedMvp = Array.isArray(raw.unfinishedMvp)
    ? raw.unfinishedMvp.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    : [];

  const roster = Array.isArray(raw.roster)
    ? raw.roster
        .filter(
          (m): m is { name: string; skills: string[] } =>
            Boolean(m) &&
            typeof m === 'object' &&
            typeof (m as Record<string, unknown>).name === 'string' &&
            Array.isArray((m as Record<string, unknown>).skills),
        )
        .map((m) => ({
          name: m.name.trim(),
          skills: m.skills.filter((s): s is string => typeof s === 'string'),
        }))
    : [];

  return {
    projectTitle,
    concept,
    remainingTimeLabel,
    completedMvp,
    unfinishedMvp,
    roster,
    crisisSummary,
  };
}

function classifyPivotError(err: unknown): ServerApiError {
  if (err instanceof ServerApiError) return err;
  if (err instanceof MalformedPivotError) {
    return new ServerApiError(err.message, 502, 'MALFORMED_PIVOT');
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
      'Gemini Free-Tier rate limit reached. Click Retry Pivot shortly or load the instant zero-API fallback pivot right now.',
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
      'Gemini API credentials were rejected. Check Settings > Secrets or load the instant fallback pivot.',
      403,
      'AUTH_ERROR',
    );
  }

  if (
    statusMatch === 503 ||
    /UNAVAILABLE|high demand|overloaded|503/i.test(message)
  ) {
    return new ServerApiError(
      'Gemini Flash is experiencing temporary high demand. Click Retry Pivot or load the instant fallback pivot right now.',
      503,
      'HIGH_DEMAND',
    );
  }

  if (/timeout|aborted|ETIMEDOUT/i.test(message)) {
    return new ServerApiError(
      'The Survival Pivot request timed out. Click Retry Pivot or load the instant fallback pivot.',
      504,
      'TIMEOUT',
    );
  }

  return new ServerApiError(
    'Unable to generate the live Survival Pivot right now. Click Retry Pivot or load the instant fallback pivot.',
    502,
    'UPSTREAM_ERROR',
  );
}

export async function generateSurvivalPivotFromGemini(
  input: PanicPivotRequest,
): Promise<SurvivalPivotPlan> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new ServerApiError(
      'Gemini API key is not configured in Settings > Secrets. Load the instant fallback pivot instead.',
      503,
      'MISSING_API_KEY',
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 25000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const rosterText =
    input.roster.length > 0
      ? input.roster.map((m) => `- ${m.name} (${m.skills.join(', ')})`).join('\n')
      : '- Hackathon Team';

  const doneText =
    input.completedMvp.length > 0
      ? input.completedMvp.map((t) => `- [DONE] ${t}`).join('\n')
      : '- None completed yet';

  const openText =
    input.unfinishedMvp.length > 0
      ? input.unfinishedMvp.map((t) => `- [UNFINISHED] ${t}`).join('\n')
      : '- All Locked MVP items done';

  const prompt = [
    `ACTIVE CRISIS: ${input.crisisSummary}`,
    `PROJECT: ${input.projectTitle}`,
    `CONCEPT: ${input.concept}`,
    `TIME REMAINING ON COUNTDOWN CLOCK: ${input.remainingTimeLabel}`,
    `COMPLETED LOCKED MVP ITEMS:\n${doneText}`,
    `UNFINISHED LOCKED MVP ITEMS:\n${openText}`,
    `TEAM ROSTER:\n${rosterText}`,
    `Generate a realistic, blunt emergency Survival Pivot Plan tailored strictly to this project, clock, and roster.`,
  ].join('\n\n');

  try {
    const response = await ai.models.generateContent({
      model: PIVOT_MODEL,
      contents: prompt,
      config: {
        systemInstruction: PANIC_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: PANIC_RESPONSE_SCHEMA,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new MalformedPivotError(
        'Gemini Flash returned an empty pivot response. Click Retry Pivot.',
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new MalformedPivotError(
        'Gemini Flash returned malformed JSON. Click Retry Pivot.',
      );
    }

    return normalizeSurvivalPivotPayload(parsed, input.crisisSummary);
  } catch (err) {
    throw classifyPivotError(err);
  }
}
