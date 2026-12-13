import type { DemoMission } from '../types/mission';
import type { WarRoomGenerateRequest } from './warRoomPlanParser';

export interface WarRoomApiErrorPayload {
  code?: string;
  error?: string;
}

export class WarRoomGenerationError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'GENERATION_FAILED', status = 500) {
    super(message);
    this.name = 'WarRoomGenerationError';
    this.code = code;
    this.status = status;
  }
}

export async function generateCustomWarRoomPlan(
  request: WarRoomGenerateRequest,
  signal?: AbortSignal,
): Promise<DemoMission> {
  let response: Response;
  try {
    response = await fetch('/api/war-room/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new WarRoomGenerationError(
        'Generation request was canceled.',
        'ABORTED',
        0,
      );
    }
    throw new WarRoomGenerationError(
      'Unable to reach the ZeroHour planning engine. Check your connection and retry, or load an instant demo instead.',
      'NETWORK_ERROR',
      0,
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    throw new WarRoomGenerationError(
      'Received an unreadable response from the war-room generator. Retry generation or switch to an instant demo.',
      'INVALID_JSON',
      response.status,
    );
  }

  if (!response.ok) {
    const errBody = (data ?? {}) as WarRoomApiErrorPayload;
    const message =
      typeof errBody.error === 'string' && errBody.error.trim().length > 0
        ? errBody.error
        : 'The war-room generator hit an unexpected error. Retry or load an instant demo.';
    throw new WarRoomGenerationError(
      message,
      errBody.code || 'UPSTREAM_ERROR',
      response.status,
    );
  }

  const parsed = data as { mission?: DemoMission };
  if (!parsed || !parsed.mission || typeof parsed.mission.id !== 'string') {
    throw new WarRoomGenerationError(
      'The generated plan was incomplete. Click Retry Generation or load an instant demo.',
      'MALFORMED_PLAN',
      502,
    );
  }

  return parsed.mission;
}
