import assert from 'node:assert/strict';
import test from 'node:test';
import { DEMO_MISSIONS } from '../data/demoMissions';
import {
  buildDefaultPhasesMap,
  buildDefaultScopeMap,
  buildDefaultTimersMap,
  calculateShipReadiness,
  parseStoredState,
} from './missionLogic';
import {
  MalformedPlanError,
  computePhaseWindows,
  normalizeGeneratedWarRoomPlan,
} from './warRoomPlanParser';

const sampleInput = {
  projectTitle: 'CampusQueue',
  durationHours: 24,
  concept:
    'Students waste 20 minutes walking across campus to find crowded dining halls. Build a 1-tap crowd pulse map with seeded rooms for the judge demo.',
  roster: [
    { id: 'tm-1', name: 'Alex', skills: ['Frontend / No-Code', 'Basic C/Python'] },
    { id: 'tm-2', name: 'Sam', skills: ['UI / Canva'] },
    { id: 'tm-3', name: 'Jordan', skills: ['Pitching & Research', 'Video Editing'] },
  ],
};

const samplePayload = {
  title: 'CampusQueue — Dining Radar',
  shortLabel: '24h CampusQueue',
  tagline: '1-tap campus crowd radar built for fast demo judging',
  problemSummary:
    'Students lose study time walking to full dining halls. CampusQueue shows live 1-tap busyness levels with zero login friction.',
  demoGoal:
    'Walk judges through 6 campus spots updating live crowd states in under 15 seconds.',
  rosterRoles: [
    { name: 'Alex', roleFocus: 'Frontend State & Quick-Tap Logic' },
    { name: 'Sam', roleFocus: 'UI Layout & Campus Spot Cards' },
    { name: 'Jordan', roleFocus: 'Pitch Deck, Sample Data & Backup Video' },
  ],
  lockedMvp: [
    {
      title: '6-Spot Campus Busyness Grid',
      description: 'Color-coded cards showing quiet, moderate, or packed status.',
      ownerName: 'Alex & Sam',
      estimatedHours: '3.0h',
    },
    {
      title: '1-Tap Crowd Check-In Control',
      description: 'Instant status update without account signup.',
      ownerName: 'Alex',
      estimatedHours: '2.5h',
    },
    {
      title: 'Curated Peak-Hour Sample Dataset',
      description: 'Realistic lunch & exam-week presets for judge testing.',
      ownerName: 'Jordan',
      estimatedHours: '1.5h',
    },
    {
      title: '90s Backup Walkthrough & 5-Slide Pitch',
      description: 'Recorded demo reel plus crisp judging story.',
      ownerName: 'Jordan',
      estimatedHours: '2.5h',
    },
  ],
  stretch: [
    {
      title: 'Filter by Distance from Dorm',
      description: 'Simple walking-time sort toggle.',
      ownerName: 'Alex',
      estimatedHours: '1.5h',
      stretchGate: 'Only after Locked MVP works on mobile.',
    },
    {
      title: 'Quiet-Spot Highlight Banner',
      description: 'Pins the emptiest spot to the top of the screen.',
      ownerName: 'Sam',
      estimatedHours: '1.0h',
      stretchGate: 'Only if 3+ hours remain before freeze.',
    },
  ],
  killList: [
    {
      title: 'Campus SSO Login & Student Verification',
      description: 'University OAuth flow and student email checks.',
      estimatedHours: 'Saved 7h',
      trapReason:
        'University SSO sandboxes never approve in 24h and add zero value during a 3-minute demo.',
    },
    {
      title: 'Computer Vision Camera People-Counter',
      description: 'Live webcam crowd counting inside dining halls.',
      estimatedHours: 'Saved 10h',
      trapReason:
        'Privacy rules and lighting glitches will stall the whole team before anything clickable ships.',
    },
    {
      title: 'Push Notification Backend Server',
      description: 'Mobile push alerts when lines drop.',
      estimatedHours: 'Saved 5h',
      trapReason:
        'Service worker push setup breaks on demo Wi-Fi—just show live state changes on screen.',
    },
  ],
  phases: [
    {
      name: 'Align & Lock Scope',
      windowLabel: 'H00–H03',
      objective: 'Lock the 6-spot schema and cut auth/camera traps upfront.',
      tasks: [
        {
          teammateName: 'Alex',
          title: 'Define spot JSON shape and state store',
          deliverable: 'Working spot state model',
          hoursLabel: 'H00–H03',
        },
        {
          teammateName: 'Sam',
          title: 'Design high-contrast busyness card layout in Canva',
          deliverable: 'Mobile & desktop card wireframe',
          hoursLabel: 'H00–H03',
        },
        {
          teammateName: 'Jordan',
          title: 'Gather 6 real campus dining/lab names and peak patterns',
          deliverable: 'Seeded spot list + judge storyline',
          hoursLabel: 'H00–H03',
        },
      ],
    },
    {
      name: 'Core Build',
      windowLabel: 'H03–H14',
      objective: 'Ship the clickable busyness board and 1-tap check-in flow.',
      tasks: [
        {
          teammateName: 'Alex',
          title: 'Build 6-spot grid and 1-tap crowd update interactions',
          deliverable: 'Clickable core flow in browser',
          hoursLabel: 'H03–H14',
        },
        {
          teammateName: 'Sam',
          title: 'Style status badges, typography, and empty/mobile views',
          deliverable: 'Polished responsive UI pass',
          hoursLabel: 'H03–H14',
        },
        {
          teammateName: 'Jordan',
          title: 'Draft 5-slide pitch deck and judge Q&A answers',
          deliverable: 'Slide deck draft + FAQ notes',
          hoursLabel: 'H03–H14',
        },
      ],
    },
    {
      name: 'Integration & Polish',
      windowLabel: 'H14–H20',
      objective: 'Verify mobile clicks, clean copy, and zero broken buttons.',
      tasks: [
        {
          teammateName: 'Alex',
          title: 'Wire local storage persistence and quick reset button',
          deliverable: 'Refresh-safe demo build',
          hoursLabel: 'H14–H20',
        },
        {
          teammateName: 'Sam',
          title: 'Audit mobile viewport spacing and readability',
          deliverable: 'Clean phone demo pass',
          hoursLabel: 'H14–H20',
        },
        {
          teammateName: 'Jordan',
          title: 'Run 3 timed demo walkthroughs to catch awkward transitions',
          deliverable: 'Final demo script',
          hoursLabel: 'H14–H20',
        },
      ],
    },
    {
      name: 'Demo & Pitch Freeze',
      windowLabel: 'H20–H24',
      objective: 'Freeze code, record 90s fallback reel, and rehearse live.',
      tasks: [
        {
          teammateName: 'Alex',
          title: 'Freeze branch and verify production link loads offline-safe',
          deliverable: 'Stable judging URL',
          hoursLabel: 'H20–H24',
        },
        {
          teammateName: 'Sam',
          title: 'Export crisp slide visuals and final title card',
          deliverable: 'Final slide visuals',
          hoursLabel: 'H20–H24',
        },
        {
          teammateName: 'Jordan',
          title: 'Record 90-second backup demo video and lead final rehearsal',
          deliverable: 'MP4 backup reel + timed pitch',
          hoursLabel: 'H20–H24',
        },
      ],
    },
  ],
};

test('normalizeGeneratedWarRoomPlan builds a valid 0% readiness custom mission with exact teammate names and skills', () => {
  const mission = normalizeGeneratedWarRoomPlan(samplePayload, sampleInput, {
    missionId: 'custom-test-1',
    createdAt: '2026-12-13T10:00:00.000Z',
  });

  assert.equal(mission.id, 'custom-test-1');
  assert.equal(mission.isCustom, true);
  assert.equal(mission.title, 'CampusQueue');
  assert.equal(mission.durationHours, 24);
  assert.equal(mission.roster.length, 3);
  assert.deepEqual(
    mission.roster.map((m) => m.name),
    ['Alex', 'Sam', 'Jordan'],
  );
  assert.deepEqual(mission.roster[2].skills, [
    'Pitching & Research',
    'Video Editing',
  ]);

  // All Locked MVP items start unchecked -> 0% readiness
  const readiness = calculateShipReadiness(mission.scopeItems);
  assert.equal(readiness.percentage, 0);
  assert.equal(readiness.doneCount, 0);
  assert.equal(readiness.totalCount, 4);

  // Kill-list items retain blunt trap reasons
  const kills = mission.scopeItems.filter((i) => i.bucket === 'kill');
  assert.equal(kills.length, 3);
  assert.ok(kills.every((k) => Boolean(k.trapReason && k.trapReason.length > 10)));

  // All phase tasks map cleanly to valid roster IDs
  const validRosterIds = new Set(mission.roster.map((m) => m.id));
  assert.equal(mission.phases.length, 4);
  for (const phase of mission.phases) {
    assert.ok(phase.tasks.length > 0);
    for (const task of phase.tasks) {
      assert.ok(validRosterIds.has(task.teammateId));
      assert.equal(task.done, false);
    }
  }
});

test('normalizeGeneratedWarRoomPlan uses AI title when user leaves projectTitle blank', () => {
  const mission = normalizeGeneratedWarRoomPlan(samplePayload, {
    ...sampleInput,
    projectTitle: '   ',
  });
  assert.equal(mission.title, 'CampusQueue — Dining Radar');
});

test('normalizeGeneratedWarRoomPlan throws MalformedPlanError when critical sections are missing', () => {
  assert.throws(
    () => normalizeGeneratedWarRoomPlan({ title: 'Broken' }, sampleInput),
    MalformedPlanError,
  );
  assert.throws(
    () => normalizeGeneratedWarRoomPlan(null, sampleInput),
    MalformedPlanError,
  );
});

test('computePhaseWindows spans H00 through final duration cleanly', () => {
  const windows12 = computePhaseWindows(12);
  assert.equal(windows12.length, 4);
  assert.ok(windows12[0].startsWith('H00–'));
  assert.ok(windows12[3].endsWith('–H12'));

  const windows36 = computePhaseWindows(36);
  assert.ok(windows36[0].startsWith('H00–'));
  assert.ok(windows36[3].endsWith('–H36'));
});

test('parseStoredState persists custom AI missions alongside preloaded demos independently', () => {
  const customMission = normalizeGeneratedWarRoomPlan(samplePayload, sampleInput, {
    missionId: 'custom-persisted-99',
  });

  const saved = {
    activeMissionId: customMission.id,
    activeTab: 'scope',
    customMissions: [customMission],
    scopeByMission: {
      ...buildDefaultScopeMap(DEMO_MISSIONS),
      [customMission.id]: customMission.scopeItems.map((item, i) =>
        i === 0 ? { ...item, done: true } : item,
      ),
    },
    phasesByMission: {
      ...buildDefaultPhasesMap(DEMO_MISSIONS),
      [customMission.id]: customMission.phases,
    },
    timersByMission: {
      ...buildDefaultTimersMap(DEMO_MISSIONS, 1000),
      [customMission.id]: {
        remainingSeconds: 18 * 3600,
        isRunning: false,
        lastUpdatedAt: 2000,
      },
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

  assert.equal(restored.activeMissionId, customMission.id);
  assert.equal(restored.customMissions.length, 1);
  assert.equal(restored.customMissions[0].isCustom, true);
  assert.equal(restored.scopeByMission[customMission.id][0].done, true);
  assert.equal(restored.timersByMission[customMission.id].remainingSeconds, 18 * 3600);
});
