import {
  AlertCircle,
  Clock,
  Cpu,
  FileText,
  Loader2,
  Rocket,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type {
  DemoMission,
  MissionSetupDraft,
  MissionSetupValidationErrors,
} from '../types/mission';
import {
  DURATION_PRESETS,
  MAX_DURATION_HOURS,
  MIN_CONCEPT_LENGTH,
  MIN_DURATION_HOURS,
  addCustomSkillToTeammate,
  addDraftTeammate,
  analyzeTeamSkillBalance,
  createDefaultMissionDraft,
  createExampleMissionDraft,
  parseDurationHours,
  removeDraftTeammate,
  removeSkillFromTeammate,
  toggleDraftTeammateSkill,
  updateDraftTeammateName,
  validateMissionDraft,
} from '../utils/missionSetupLogic';
import {
  loadMissionSetupDraft,
  saveMissionSetupDraft,
} from '../utils/missionSetupStorage';
import {
  WarRoomGenerationError,
  generateCustomWarRoomPlan,
} from '../utils/warRoomApi';
import { GenerationStatusPanel } from './GenerationStatusPanel';
import { PreloadedDemosStrip } from './PreloadedDemosStrip';
import { TeamRosterBuilder } from './TeamRosterBuilder';
import { TeamSkillBalanceCard } from './TeamSkillBalanceCard';

interface MissionSetupViewProps {
  demoMissions: DemoMission[];
  customMissions: DemoMission[];
  activeMission: DemoMission;
  resetSignal?: number;
  onSelectMission: (missionId: string) => void;
  onOpenScopeTriage: () => void;
  onCustomMissionCreated: (mission: DemoMission) => void;
}

const EMPTY_ERRORS: MissionSetupValidationErrors = {
  teammateErrors: {},
};

export function MissionSetupView({
  demoMissions,
  customMissions,
  activeMission,
  resetSignal = 0,
  onSelectMission,
  onOpenScopeTriage,
  onCustomMissionCreated,
}: MissionSetupViewProps) {
  const [draft, setDraft] = useState<MissionSetupDraft>(() =>
    loadMissionSetupDraft(),
  );
  const [errors, setErrors] = useState<MissionSetupValidationErrors>(EMPTY_ERRORS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isConfirmingReplace, setIsConfirmingReplace] = useState(false);
  const [generationError, setGenerationError] = useState<{
    message: string;
    code?: string;
  } | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    saveMissionSetupDraft(draft);
  }, [draft]);

  useEffect(() => {
    if (resetSignal > 0) {
      setDraft(createDefaultMissionDraft());
      setErrors(EMPTY_ERRORS);
      setGenerationError(null);
      setIsConfirmingReplace(false);
    }
  }, [resetSignal]);

  useEffect(() => {
    if (!activeMission.isCustom && isConfirmingReplace) {
      setIsConfirmingReplace(false);
    }
  }, [activeMission.isCustom, isConfirmingReplace]);

  const skillBalance = useMemo(() => analyzeTeamSkillBalance(draft), [draft]);
  const parsedDuration = parseDurationHours(draft.durationHours);
  const conceptLength = draft.concept.trim().length;

  const updateDraft = (
    updater: (prev: MissionSetupDraft) => MissionSetupDraft,
  ) => {
    setDraft(updater);
    if (generationError) {
      setGenerationError(null);
    }
  };

  const handleLoadExample = () => {
    if (isGenerating) return;
    setDraft(createExampleMissionDraft());
    setErrors(EMPTY_ERRORS);
    setGenerationError(null);
  };

  const handleClearForm = () => {
    if (isGenerating) return;
    setDraft(createDefaultMissionDraft());
    setErrors(EMPTY_ERRORS);
    setGenerationError(null);
  };

  const runGeneration = async () => {
    if (inFlightRef.current) return;

    const result = validateMissionDraft(draft);
    if (!result.isValid || !result.brief) {
      setErrors(result.errors);
      setGenerationError(null);
      return;
    }

    setErrors(EMPTY_ERRORS);
    setGenerationError(null);
    inFlightRef.current = true;
    setIsGenerating(true);

    try {
      const mission = await generateCustomWarRoomPlan({
        projectTitle: draft.projectTitle.trim(),
        durationHours: result.brief.durationHours,
        concept: result.brief.concept,
        roster: result.brief.roster,
      });

      onCustomMissionCreated(mission);
    } catch (err) {
      if (err instanceof WarRoomGenerationError) {
        setGenerationError({ message: err.message, code: err.code });
      } else {
        setGenerationError({
          message:
            'Could not complete war-room generation right now. Retry or load an instant demo instead.',
          code: 'UNKNOWN_ERROR',
        });
      }
    } finally {
      inFlightRef.current = false;
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;

    const result = validateMissionDraft(draft);
    if (!result.isValid || !result.brief) {
      setErrors(result.errors);
      setGenerationError(null);
      setIsConfirmingReplace(false);
      return;
    }

    if (activeMission.isCustom && !isConfirmingReplace) {
      setErrors(EMPTY_ERRORS);
      setIsConfirmingReplace(true);
      return;
    }

    setIsConfirmingReplace(false);
    void runGeneration();
  };

  const handleLoadInstantDemoFallback = () => {
    const fallbackDemo = demoMissions[0];
    if (fallbackDemo) {
      onSelectMission(fallbackDemo.id);
      onOpenScopeTriage();
    }
  };

  return (
    <section
      id="panel-setup"
      role="tabpanel"
      aria-labelledby="tab-setup"
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="border-b border-slate-800/80 pb-4">
        <p className="text-xs font-medium text-slate-400">
          Mission Control Intake · Preloaded Demos (Zero API) or Single-Call Gemini Flash Engine
        </p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
          Mission Setup & Team Roster
        </h1>
      </div>

      {/* 1. Instant Preloaded Demos Strip */}
      <PreloadedDemosStrip
        missions={demoMissions}
        activeMissionId={activeMission.id}
        onSelectMission={onSelectMission}
        onOpenScopeTriage={onOpenScopeTriage}
      />

      {/* Saved Custom AI Missions Quick-Switch Bar (only when user has generated custom missions) */}
      {customMissions.length > 0 && (
        <div
          data-testid="saved-custom-missions"
          className="rounded-lg border border-emerald-500/35 bg-[#0D171F] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <h2 className="text-xs font-semibold text-emerald-200">
                Saved Custom AI Missions ({customMissions.length})
              </h2>
            </div>
            <span className="text-[11px] text-slate-400">
              Stored locally — switch anytime with zero API calls
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {customMissions.map((custom) => {
              const isSelected = custom.id === activeMission.id;
              return (
                <button
                  key={custom.id}
                  type="button"
                  onClick={() => {
                    onSelectMission(custom.id);
                    onOpenScopeTriage();
                  }}
                  aria-pressed={isSelected}
                  className={`inline-flex h-8 items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
                    isSelected
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-700/80 bg-[#121B28] text-slate-200 hover:border-emerald-500/40'
                  }`}
                >
                  <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
                    {custom.durationHours}h
                  </span>
                  <span className="truncate max-w-[220px]">{custom.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Custom Mission Intake Panel + Live Skill Balance Side Rail */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Structured Mission Intake Briefing Deck */}
        <form
          onSubmit={handleSubmit}
          noValidate
          data-testid="custom-mission-form"
          className="space-y-6 rounded-lg border border-slate-800/90 bg-[#0F1522] p-5 sm:p-6 lg:col-span-8"
        >
          {/* Form Header + Quick Helpers */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-100">
                  Configure Custom Mission
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Enter your real remaining hours, concrete demo goal, and honest team skills.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLoadExample}
                disabled={isGenerating}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-700 bg-[#151E30] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-emerald-500/45 hover:bg-[#1A263C] hover:text-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Load Example Draft</span>
              </button>

              <button
                type="button"
                onClick={handleClearForm}
                disabled={isGenerating}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-800 bg-[#121927] px-2.5 text-xs font-medium text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Clear Form</span>
              </button>
            </div>
          </div>

          {/* Row 1: Project Title + Hackathon Duration */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Project Title (Optional) */}
            <div className="space-y-1.5 md:col-span-6">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="mission-project-title"
                  className="text-xs font-semibold text-slate-200"
                >
                  Project Title
                </label>
                <span className="text-[11px] text-slate-500">
                  Optional · Auto-suggested if blank
                </span>
              </div>
              <input
                id="mission-project-title"
                type="text"
                disabled={isGenerating}
                value={draft.projectTitle}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    projectTitle: e.target.value,
                  }))
                }
                placeholder="e.g., PulseCheck Campus or FloodPin"
                className="h-10 w-full rounded-md border border-slate-700/90 bg-[#0B101B] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 disabled:opacity-60"
              />
            </div>

            {/* Hackathon Duration / Hours Remaining */}
            <div className="space-y-1.5 md:col-span-6">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="mission-duration-hours"
                  className="text-xs font-semibold text-slate-200"
                >
                  Hours Remaining
                </label>
                <span className="font-mono text-[11px] text-slate-500">
                  {MIN_DURATION_HOURS}–{MAX_DURATION_HOURS}h
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Duration quick presets"
                  className="flex items-center gap-1.5"
                >
                  {DURATION_PRESETS.map((preset) => {
                    const isSelected = parsedDuration === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={isGenerating}
                        aria-pressed={isSelected}
                        onClick={() => {
                          updateDraft((prev) => ({
                            ...prev,
                            durationHours: String(preset),
                          }));
                          if (errors.durationHours) {
                            setErrors((prev) => ({
                              ...prev,
                              durationHours: undefined,
                            }));
                          }
                        }}
                        className={`h-10 rounded-md border px-2.5 font-mono text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 disabled:opacity-55 ${
                          isSelected
                            ? preset <= 12
                              ? 'border-amber-500/65 bg-amber-500/15 text-amber-200'
                              : 'border-emerald-500/65 bg-emerald-500/15 text-emerald-200'
                            : 'border-slate-700/90 bg-[#121927] text-slate-300 hover:border-slate-600 hover:text-slate-100'
                        }`}
                      >
                        {preset}h
                      </button>
                    );
                  })}
                </div>

                <div className="relative flex-1 min-w-[96px]">
                  <Clock
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="mission-duration-hours"
                    type="number"
                    disabled={isGenerating}
                    min={MIN_DURATION_HOURS}
                    max={MAX_DURATION_HOURS}
                    step="1"
                    value={draft.durationHours}
                    onChange={(e) => {
                      updateDraft((prev) => ({
                        ...prev,
                        durationHours: e.target.value,
                      }));
                      if (errors.durationHours) {
                        setErrors((prev) => ({
                          ...prev,
                          durationHours: undefined,
                        }));
                      }
                    }}
                    placeholder="Custom"
                    aria-invalid={Boolean(errors.durationHours)}
                    className={`h-10 w-full rounded-md border bg-[#0B101B] pl-8 pr-3 font-mono text-sm text-slate-100 tabular-nums placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 disabled:opacity-60 ${
                      errors.durationHours
                        ? 'border-red-500/70'
                        : 'border-slate-700/90'
                    }`}
                  />
                </div>
              </div>

              {errors.durationHours && (
                <p
                  role="alert"
                  data-testid="duration-error"
                  className="flex items-center gap-1.5 text-xs text-red-300"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
                  <span>{errors.durationHours}</span>
                </p>
              )}
            </div>
          </div>

          {/* Row 2: Project Concept & Problem Statement */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="mission-concept"
                className="text-xs font-semibold text-slate-200"
              >
                Project Concept & Problem Statement
              </label>
              <span
                data-testid="concept-char-count"
                className={`font-mono text-[11px] tabular-nums ${
                  conceptLength >= MIN_CONCEPT_LENGTH
                    ? 'text-emerald-400'
                    : conceptLength > 0
                      ? 'text-amber-400'
                      : 'text-slate-500'
                }`}
              >
                {conceptLength} chars · min {MIN_CONCEPT_LENGTH}
              </span>
            </div>

            <textarea
              id="mission-concept"
              rows={4}
              disabled={isGenerating}
              value={draft.concept}
              onChange={(e) => {
                updateDraft((prev) => ({
                  ...prev,
                  concept: e.target.value,
                }));
                if (errors.concept) {
                  setErrors((prev) => ({ ...prev, concept: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.concept)}
              placeholder="What problem are you solving, who is it for, and what do you realistically want judges to see working in the demo?"
              className={`w-full rounded-md border bg-[#0B101B] p-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 disabled:opacity-60 ${
                errors.concept ? 'border-red-500/70' : 'border-slate-700/90'
              }`}
            />

            {errors.concept && (
              <p
                role="alert"
                data-testid="concept-error"
                className="flex items-center gap-1.5 text-xs text-red-300"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
                <span>{errors.concept}</span>
              </p>
            )}
          </div>

          {/* 3. Dynamic Team Roster Builder */}
          <TeamRosterBuilder
            roster={draft.roster}
            rosterError={errors.roster}
            teammateErrors={errors.teammateErrors}
            onAddTeammate={() => {
              if (isGenerating) return;
              updateDraft((prev) => ({
                ...prev,
                roster: addDraftTeammate(prev.roster),
              }));
            }}
            onRemoveTeammate={(teammateId) => {
              if (isGenerating) return;
              updateDraft((prev) => ({
                ...prev,
                roster: removeDraftTeammate(prev.roster, teammateId),
              }));
              setErrors((prev) => {
                const nextTeammateErrors = { ...prev.teammateErrors };
                delete nextTeammateErrors[teammateId];
                return { ...prev, teammateErrors: nextTeammateErrors };
              });
            }}
            onUpdateName={(teammateId, name) => {
              if (isGenerating) return;
              updateDraft((prev) => ({
                ...prev,
                roster: updateDraftTeammateName(prev.roster, teammateId, name),
              }));
              setErrors((prev) => {
                const nextTeammateErrors = { ...prev.teammateErrors };
                delete nextTeammateErrors[teammateId];
                return {
                  ...prev,
                  roster: undefined,
                  teammateErrors: nextTeammateErrors,
                };
              });
            }}
            onToggleSkill={(teammateId, skill) => {
              if (isGenerating) return;
              updateDraft((prev) => ({
                ...prev,
                roster: toggleDraftTeammateSkill(prev.roster, teammateId, skill),
              }));
              setErrors((prev) => {
                const nextTeammateErrors = { ...prev.teammateErrors };
                delete nextTeammateErrors[teammateId];
                return {
                  ...prev,
                  roster: undefined,
                  teammateErrors: nextTeammateErrors,
                };
              });
            }}
            onAddCustomSkill={(teammateId, skill) => {
              if (isGenerating) return;
              updateDraft((prev) => ({
                ...prev,
                roster: addCustomSkillToTeammate(prev.roster, teammateId, skill),
              }));
              setErrors((prev) => {
                const nextTeammateErrors = { ...prev.teammateErrors };
                delete nextTeammateErrors[teammateId];
                return {
                  ...prev,
                  roster: undefined,
                  teammateErrors: nextTeammateErrors,
                };
              });
            }}
            onRemoveSkill={(teammateId, skill) => {
              if (isGenerating) return;
              updateDraft((prev) => ({
                ...prev,
                roster: removeSkillFromTeammate(prev.roster, teammateId, skill),
              }));
            }}
          />

          {/* Mobile/Inline Staged Loading or Error Alert right above submit for visibility */}
          <div className="lg:hidden">
            <GenerationStatusPanel
              isGenerating={isGenerating}
              errorMessage={generationError?.message ?? null}
              errorCode={generationError?.code ?? null}
              onRetry={() => void runGeneration()}
              onLoadInstantDemo={handleLoadInstantDemoFallback}
            />
          </div>

          {/* Safe Confirmation Guard when an Active Custom AI Mission is Loaded */}
          {isConfirmingReplace && activeMission.isCustom && !isGenerating && (
            <div
              data-testid="custom-mission-confirm-guard"
              role="alert"
              className="rounded-md border border-amber-500/50 bg-[#1B150E] p-4"
            >
              <p className="text-xs font-semibold text-amber-200">
                Active Custom AI Mission Loaded: {activeMission.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Generating a new plan will switch the active workspace to your new mission. Your
                current custom mission stays saved in the Mission Switcher so no work is lost.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="confirm-replace-generate-button"
                  onClick={() => {
                    setIsConfirmingReplace(false);
                    void runGeneration();
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded border border-emerald-500/65 bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Confirm &amp; Generate (1 Flash Call)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsConfirmingReplace(false)}
                  className="inline-flex h-8 items-center rounded border border-slate-700 bg-[#121927] px-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Primary Submit Action Row */}
          <div className="flex flex-col justify-between gap-3 border-t border-slate-800/80 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-400">
              1 structured Gemini Flash call · Draft auto-saved locally.
            </p>

            <button
              type="submit"
              disabled={isGenerating}
              aria-busy={isGenerating}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-emerald-500/70 bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Generating War-Room Plan...</span>
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  <span>Generate War-Room Plan</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right: Live Skill Balance Readout + Staged Progress / Error Recovery */}
        <aside className="space-y-4 lg:sticky lg:top-[120px] lg:col-span-4">
          <TeamSkillBalanceCard assessment={skillBalance} />

          <div className="hidden lg:block">
            <GenerationStatusPanel
              isGenerating={isGenerating}
              errorMessage={generationError?.message ?? null}
              errorCode={generationError?.code ?? null}
              onRetry={() => void runGeneration()}
              onLoadInstantDemo={handleLoadInstantDemoFallback}
            />
          </div>
        </aside>
      </div>
    </section>
  );
}
