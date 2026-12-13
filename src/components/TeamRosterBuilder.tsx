import { AlertCircle, Plus, Trash2, Users, X } from 'lucide-react';
import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { MissionDraftTeammate } from '../types/mission';
import {
  MAX_ROSTER_SIZE,
  MIN_ROSTER_SIZE,
  PRESET_SKILL_TAGS,
} from '../utils/missionSetupLogic';

interface TeamRosterBuilderProps {
  roster: MissionDraftTeammate[];
  rosterError?: string;
  teammateErrors: Record<string, string>;
  onAddTeammate: () => void;
  onRemoveTeammate: (teammateId: string) => void;
  onUpdateName: (teammateId: string, name: string) => void;
  onToggleSkill: (teammateId: string, skill: string) => void;
  onAddCustomSkill: (teammateId: string, skill: string) => void;
  onRemoveSkill: (teammateId: string, skill: string) => void;
}

const PRESET_LOWER_SET = new Set<string>(
  PRESET_SKILL_TAGS.map((tag) => tag.toLowerCase()),
);

export function TeamRosterBuilder({
  roster,
  rosterError,
  teammateErrors,
  onAddTeammate,
  onRemoveTeammate,
  onUpdateName,
  onToggleSkill,
  onAddCustomSkill,
  onRemoveSkill,
}: TeamRosterBuilderProps) {
  const [customInputs, setCustomInputs] = useState<Record<string, string>>({});

  const canAddMore = roster.length < MAX_ROSTER_SIZE;
  const canRemove = roster.length > MIN_ROSTER_SIZE;

  const handleCommitCustomSkill = (teammateId: string) => {
    const value = (customInputs[teammateId] ?? '').trim();
    if (!value) return;
    onAddCustomSkill(teammateId, value);
    setCustomInputs((prev) => ({ ...prev, [teammateId]: '' }));
  };

  const handleCustomKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    teammateId: string,
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCommitCustomSkill(teammateId);
    }
  };

  return (
    <div
      data-testid="team-roster-builder"
      className="space-y-4 border-t border-slate-800/80 pt-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-100">
              Dynamic Team Roster
            </h3>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {roster.length}/{MAX_ROSTER_SIZE}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Tag honest skill levels so scope cuts and workstreams match what your crew can actually ship.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddTeammate}
          disabled={!canAddMore}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-700 bg-[#151E30] px-3 text-xs font-semibold text-slate-100 transition-colors hover:border-emerald-500/50 hover:bg-[#1B273E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{canAddMore ? 'Add Teammate' : 'Max 6 Teammates'}</span>
        </button>
      </div>

      {rosterError && (
        <div
          role="alert"
          data-testid="roster-error"
          className="flex items-start gap-2 rounded-md border border-red-500/45 bg-red-950/35 px-3 py-2.5 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
          <span>{rosterError}</span>
        </div>
      )}

      <div className="space-y-3">
        {roster.map((member, index) => {
          const slotLabel = `Teammate ${index + 1}`;
          const cardError = teammateErrors[member.id];
          const customSkills = member.skills.filter(
            (skill) => !PRESET_LOWER_SET.has(skill.toLowerCase()),
          );
          const customInputValue = customInputs[member.id] ?? '';

          return (
            <div
              key={member.id}
              data-testid={`roster-slot-${index + 1}`}
              className={`rounded-md border p-4 transition-colors ${
                cardError
                  ? 'border-red-500/55 bg-[#15121D]'
                  : 'border-slate-800/90 bg-[#121927]'
              }`}
            >
              {/* Name Row + Remove */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-700 bg-[#0D1320] font-mono text-xs font-semibold text-slate-300 tabular-nums">
                    0{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`teammate-name-${member.id}`}
                      className="sr-only"
                    >
                      {slotLabel} name
                    </label>
                    <input
                      id={`teammate-name-${member.id}`}
                      type="text"
                      value={member.name}
                      onChange={(e) => onUpdateName(member.id, e.target.value)}
                      placeholder={`e.g., ${index === 0 ? 'Alex' : index === 1 ? 'Sam' : slotLabel}`}
                      className="h-9 w-full max-w-xs rounded border border-slate-700/90 bg-[#0B101B] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {member.skills.length}{' '}
                    {member.skills.length === 1 ? 'skill' : 'skills'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveTeammate(member.id)}
                    disabled={!canRemove}
                    aria-label={`Remove ${member.name.trim() || slotLabel}`}
                    title={
                      canRemove
                        ? `Remove ${member.name.trim() || slotLabel}`
                        : 'At least 1 teammate is required'
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-800 bg-[#0D1320] text-slate-400 transition-colors hover:border-red-500/40 hover:bg-red-950/50 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Honest Skill Tag Picker */}
              <div className="mt-3">
                <p className="mb-2 text-[11px] font-medium text-slate-400">
                  Honest Skill Tags
                </p>
                <div
                  role="group"
                  aria-label={`Skill tags for ${member.name.trim() || slotLabel}`}
                  className="flex flex-wrap gap-1.5"
                >
                  {PRESET_SKILL_TAGS.map((skill) => {
                    const isSelected = member.skills.some(
                      (s) => s.toLowerCase() === skill.toLowerCase(),
                    );
                    return (
                      <button
                        key={skill}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onToggleSkill(member.id, skill)}
                        className={`inline-flex h-8 items-center rounded border px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
                          isSelected
                            ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                            : 'border-slate-700/80 bg-[#0D1320] text-slate-300 hover:border-slate-600 hover:text-slate-100'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Custom Skills (One-Click Remove) */}
              {customSkills.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {customSkills.map((customSkill) => (
                    <span
                      key={customSkill}
                      className="inline-flex h-7 items-center gap-1 rounded border border-amber-500/45 bg-amber-500/10 pl-2.5 pr-1 text-xs font-medium text-amber-200"
                    >
                      <span>{customSkill}</span>
                      <button
                        type="button"
                        onClick={() => onRemoveSkill(member.id, customSkill)}
                        aria-label={`Remove skill "${customSkill}" from ${member.name.trim() || slotLabel}`}
                        className="inline-flex h-5 w-5 items-center justify-center rounded text-amber-300/80 transition-colors hover:bg-amber-500/20 hover:text-amber-100"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Inline Custom Skill Input */}
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                <label
                  htmlFor={`custom-skill-${member.id}`}
                  className="sr-only"
                >
                  Add custom skill for {member.name.trim() || slotLabel}
                </label>
                <input
                  id={`custom-skill-${member.id}`}
                  type="text"
                  value={customInputValue}
                  onChange={(e) =>
                    setCustomInputs((prev) => ({
                      ...prev,
                      [member.id]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => handleCustomKeyDown(e, member.id)}
                  placeholder="Custom skill (e.g., Hardware / Arduino, Figma)"
                  className="h-8 min-w-[200px] flex-1 rounded border border-slate-700/80 bg-[#0B101B] px-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => handleCommitCustomSkill(member.id)}
                  disabled={customInputValue.trim().length === 0}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded border border-slate-700 bg-[#151E30] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-[#1B263B] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  <span>Add Skill</span>
                </button>
              </div>

              {cardError && (
                <p
                  role="alert"
                  className="mt-2.5 flex items-center gap-1.5 text-xs text-red-300"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
                  <span>{cardError}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
