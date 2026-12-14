import assert from 'node:assert/strict';
import test from 'node:test';
import { DEMO_MISSIONS } from '../data/demoMissions.ts';
import { getInstantDemoPivotPlan } from '../data/demoPivots.ts';
import {
  compileSprintBriefMarkdown,
  compileSprintBriefPlainText,
  getExportFilename,
  slugifyProjectName,
} from './briefExporter.ts';
import { calculateShipReadiness } from './missionLogic.ts';
import {
  activatePanicMode,
  createDefaultPanicState,
  toggleFallbackStep,
} from './panicLogic.ts';

test('slugifyProjectName and getExportFilename produce clean project-based slugs', () => {
  assert.equal(
    slugifyProjectName('PulseCheck — 24h AI Health Companion'),
    'pulsecheck-24h-ai-health-companion',
  );
  assert.equal(
    getExportFilename('FloodPin Tracker', 'md'),
    'floodpin-tracker-sprint-brief.md',
  );
  assert.equal(
    getExportFilename('FloodPin Tracker', 'txt'),
    'floodpin-tracker-sprint-brief.txt',
  );
  assert.equal(slugifyProjectName('!!!   '), 'zerohour');
});

test('compileSprintBriefMarkdown omits Panic Alert when Panic Mode is inactive and reflects live checkboxes', () => {
  const mission = DEMO_MISSIONS[0];
  const readiness = calculateShipReadiness(mission.scopeItems);
  const md = compileSprintBriefMarkdown({
    mission,
    readiness,
    remainingSeconds: 18 * 3600 + 30 * 60 + 5,
    panicState: createDefaultPanicState(),
    format: 'markdown',
  });

  assert.match(md, /# ZeroHour Sprint Brief — PulseCheck/);
  assert.match(md, /\*\*Mode:\*\* Preloaded Demo/);
  assert.match(md, /`18:30:05`/);
  assert.match(md, new RegExp(`\`${readiness.percentage}%\``));
  assert.doesNotMatch(md, /ZEROHOUR PANIC MODE ACTIVE/);
  assert.doesNotMatch(md, /\[FROZEN — PANIC MODE\]/);

  // Must include roster, Locked MVP checkboxes, Stretch, Kill-List traps, and Phases
  assert.match(md, /## Team Roster & Skill Mix/);
  assert.match(md, /- \[x\] \*\*/);
  assert.match(md, /- \[ \] \*\*/);
  assert.match(md, /## Stretch Goals \(Only if Early\)/);
  assert.match(md, /## Kill-List \(Cut Immediately\)/);
  assert.match(md, /Why This Traps Teams:/);
  assert.match(md, /## Time-Boxed Team Schedule/);
  assert.match(md, /### Phase 1:/);
});

test('compileSprintBriefMarkdown pins Panic Mode Alert at top and marks Stretch frozen when active', () => {
  const mission = DEMO_MISSIONS[1];
  const readiness = calculateShipReadiness(mission.scopeItems);
  const pivot = getInstantDemoPivotPlan(mission, 'API / Integration Failed');
  let panicState = activatePanicMode('API / Integration Failed', pivot);
  panicState = toggleFallbackStep(panicState, pivot.fallbackSteps[0].id);

  const md = compileSprintBriefMarkdown({
    mission,
    readiness,
    remainingSeconds: 5400,
    panicState,
    format: 'markdown',
  });

  const panicIndex = md.indexOf('## 🚨 ZEROHOUR PANIC MODE ACTIVE');
  const rosterIndex = md.indexOf('## Team Roster & Skill Mix');
  assert.ok(panicIndex > 0, 'Panic Alert section should appear in brief');
  assert.ok(
    panicIndex < rosterIndex,
    'Panic Alert section must be pinned above Team Roster',
  );

  assert.match(md, /API \/ Integration Failed/);
  assert.match(md, /### Keep Live \(Must Work for Judges\)/);
  assert.match(md, /### Fake \/ Mock Cleanly Right Now/);
  assert.match(md, /### Fallback Demo Checklist \(1\/\d+ Done\)/);
  assert.match(md, /### Judge-Proof Q&A Talking Points/);
  assert.match(md, /## Stretch Goals \(Only if Early\) \[FROZEN — PANIC MODE\]/);
});

test('compileSprintBriefMarkdown chat mode avoids hash headers and compiles clean pasteable text', () => {
  const mission = DEMO_MISSIONS[2];
  const readiness = calculateShipReadiness(mission.scopeItems);
  const chat = compileSprintBriefMarkdown({
    mission,
    readiness,
    remainingSeconds: 3600,
    panicState: createDefaultPanicState(),
    format: 'chat',
  });

  assert.doesNotMatch(chat, /^#/m);
  assert.match(chat, /\*ZEROHOUR SPRINT BRIEF/);
  assert.match(chat, /\*LOCKED MVP/);
  assert.match(chat, /\*KILL-LIST/);
  assert.match(chat, /\*TIME-BOXED TEAM SCHEDULE\*/);
});

test('compileSprintBriefPlainText outputs clean plain text with zero Markdown formatting markers', () => {
  const mission = { ...DEMO_MISSIONS[0], isCustom: true };
  const readiness = calculateShipReadiness(mission.scopeItems);
  const pivot = getInstantDemoPivotPlan(mission, 'Database deploy failed');
  const panicState = activatePanicMode('Database deploy failed', pivot);

  const txt = compileSprintBriefPlainText({
    mission,
    readiness,
    remainingSeconds: 2700,
    panicState,
  });

  assert.match(txt, /^ZEROHOUR SPRINT BRIEF:/);
  assert.match(txt, /Mode:\s+Custom AI Mission/);
  assert.match(txt, /Time Remaining:\s+00:45:00/);
  assert.match(txt, /!!! ZEROHOUR PANIC MODE ACTIVE !!!/);
  assert.match(txt, /\[FROZEN - PANIC MODE\]/);
  assert.doesNotMatch(txt, /\*\*|~~|##/);
});
