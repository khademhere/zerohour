import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_ROSTER_SIZE,
  addCustomSkillToTeammate,
  addDraftTeammate,
  analyzeTeamSkillBalance,
  createDefaultMissionDraft,
  createExampleMissionDraft,
  parseStoredMissionDraft,
  removeDraftTeammate,
  removeSkillFromTeammate,
  toggleDraftTeammateSkill,
  updateDraftTeammateName,
  validateMissionDraft,
} from './missionSetupLogic';

test('default draft starts with 2 editable teammates and 24h duration', () => {
  const draft = createDefaultMissionDraft();
  assert.equal(draft.durationHours, '24');
  assert.equal(draft.roster.length, 2);
  assert.equal(draft.concept, '');
});

test('roster builder enforces max 6 and min 1 teammates', () => {
  let roster = createDefaultMissionDraft().roster;
  for (let i = 0; i < 10; i++) {
    roster = addDraftTeammate(roster, `tm-extra-${i}`);
  }
  assert.equal(roster.length, MAX_ROSTER_SIZE);

  // Remove down to 1 and ensure last teammate cannot be removed
  while (roster.length > 1) {
    roster = removeDraftTeammate(roster, roster[roster.length - 1].id);
  }
  assert.equal(roster.length, 1);
  const afterAttempt = removeDraftTeammate(roster, roster[0].id);
  assert.equal(afterAttempt.length, 1);
});

test('preset skill toggle and custom skill add/dedupe/remove work cleanly', () => {
  let roster = createDefaultMissionDraft().roster;
  const id = roster[0].id;

  roster = updateDraftTeammateName(roster, id, 'Alex');
  roster = toggleDraftTeammateSkill(roster, id, 'Basic C/Python');
  assert.deepEqual(roster[0].skills, ['Basic C/Python']);

  roster = addCustomSkillToTeammate(roster, id, 'Hardware / Arduino');
  assert.deepEqual(roster[0].skills, ['Basic C/Python', 'Hardware / Arduino']);

  // Duplicate custom skill (case-insensitive) should be ignored
  roster = addCustomSkillToTeammate(roster, id, '  hardware / arduino ');
  assert.equal(roster[0].skills.length, 2);

  // Removing custom skill
  roster = removeSkillFromTeammate(roster, id, 'Hardware / Arduino');
  assert.deepEqual(roster[0].skills, ['Basic C/Python']);

  // Toggling preset skill off
  roster = toggleDraftTeammateSkill(roster, id, 'Basic C/Python');
  assert.deepEqual(roster[0].skills, []);
});

test('live skill balance detects design/pitch heavy, ultra-short sprint, and balanced crew', () => {
  // Design & Pitch heavy (0 coders)
  const designOnly = createDefaultMissionDraft();
  designOnly.durationHours = '24';
  designOnly.roster = [
    { id: '1', name: 'Maya', skills: ['UI / Canva'] },
    { id: '2', name: 'Devon', skills: ['Pitching & Research', 'Video Editing'] },
  ];
  const designEval = analyzeTeamSkillBalance(designOnly);
  assert.equal(designEval.tone, 'amber');
  assert.equal(designEval.mix.codingCount, 0);
  assert.match(designEval.detail, /Design & Pitch heavy/i);

  // Ultra-short sprint (<= 12h) with coders
  const shortSprint = createExampleMissionDraft();
  shortSprint.durationHours = '12';
  const shortEval = analyzeTeamSkillBalance(shortSprint);
  assert.equal(shortEval.tone, 'amber');
  assert.match(shortEval.detail, /Ultra-short sprint/i);

  // Balanced 24h crew
  const balanced = createExampleMissionDraft();
  const balancedEval = analyzeTeamSkillBalance(balanced);
  assert.equal(balancedEval.tone, 'emerald');
  assert.match(balancedEval.detail, /Balanced crew/i);
  assert.equal(balancedEval.mix.codingCount, 1);
  assert.equal(balancedEval.mix.designCount, 1);
  assert.equal(balancedEval.mix.pitchCount, 1);
});

test('validation catches missing concept, bad duration, and incomplete teammates', () => {
  const blank = createDefaultMissionDraft();
  blank.durationHours = '0';
  const res = validateMissionDraft(blank);
  assert.equal(res.isValid, false);
  assert.ok(res.errors.concept);
  assert.ok(res.errors.durationHours);
  assert.ok(res.errors.roster);
  assert.equal(res.brief, null);

  // Partial teammate (name but no skill)
  const partial = createExampleMissionDraft();
  partial.roster.push({ id: 'tm-partial', name: 'Taylor', skills: [] });
  const partialRes = validateMissionDraft(partial);
  assert.equal(partialRes.isValid, false);
  assert.ok(partialRes.errors.teammateErrors['tm-partial']);
});

test('validation succeeds on complete draft and auto-suggests title when blank', () => {
  const example = createExampleMissionDraft();
  example.projectTitle = '';
  const res = validateMissionDraft(example, '2026-12-13T10:00:00.000Z');
  assert.equal(res.isValid, true);
  assert.ok(res.brief);
  assert.equal(res.brief.isAutoSuggestedTitle, true);
  assert.ok(res.brief.resolvedTitle.length > 0);
  assert.equal(res.brief.durationHours, 24);
  assert.equal(res.brief.roster.length, 3);
});

test('parseStoredMissionDraft recovers cleanly from corrupt JSON and restores valid drafts', () => {
  const corrupted = parseStoredMissionDraft('{not-valid-json');
  assert.equal(corrupted.roster.length, 2);

  const example = createExampleMissionDraft();
  const restored = parseStoredMissionDraft(JSON.stringify(example));
  assert.equal(restored.projectTitle, example.projectTitle);
  assert.equal(restored.durationHours, '24');
  assert.equal(restored.roster.length, 3);
  assert.deepEqual(restored.roster[1].skills, ['UI / Canva', 'Figma']);
});
