import { Clock, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { DemoMission } from '../types/mission';
import {
  computePhaseProgress,
  computeTeammateProgress,
  filterTimelinePhases,
} from '../utils/timelineOperations';
import { AddTimelineTaskForm } from './AddTimelineTaskForm';
import { TimelineTaskCard } from './TimelineTaskCard';

interface TeamTimelineViewProps {
  mission: DemoMission;
  onToggleTaskDone: (phaseId: string, taskId: string) => void;
  onReassignTask: (phaseId: string, taskId: string, newTeammateId: string) => void;
  onAddTask: (
    phaseId: string,
    input: {
      title: string;
      teammateId: string;
      deliverable?: string;
      hoursLabel?: string;
    },
  ) => void;
  onDeleteTask: (phaseId: string, taskId: string) => void;
}

export function TeamTimelineView({
  mission,
  onToggleTaskDone,
  onReassignTask,
  onAddTask,
  onDeleteTask,
}: TeamTimelineViewProps) {
  const [selectedTeammateId, setSelectedTeammateId] = useState<string | null>(null);
  const [selectedPhaseId, setSelectedPhaseId] = useState<string | null>(null);

  // Reset local filters cleanly when switching missions
  useEffect(() => {
    setSelectedTeammateId(null);
    setSelectedPhaseId(null);
  }, [mission.id]);

  const teammateProgress = useMemo(
    () => computeTeammateProgress(mission.roster, mission.phases),
    [mission.roster, mission.phases],
  );

  const progressByTeammateId = useMemo(
    () => new Map(teammateProgress.map((item) => [item.teammateId, item])),
    [teammateProgress],
  );

  const visiblePhases = useMemo(
    () => filterTimelinePhases(mission.phases, selectedTeammateId, selectedPhaseId),
    [mission.phases, selectedTeammateId, selectedPhaseId],
  );

  const totalTasks = useMemo(
    () => mission.phases.reduce((acc, p) => acc + p.tasks.length, 0),
    [mission.phases],
  );
  const completedTasks = useMemo(
    () =>
      mission.phases.reduce(
        (acc, p) => acc + p.tasks.filter((t) => Boolean(t.done)).length,
        0,
      ),
    [mission.phases],
  );

  const visibleTaskCount = useMemo(
    () => visiblePhases.reduce((acc, p) => acc + p.tasks.length, 0),
    [visiblePhases],
  );

  const hasActiveFilter = selectedTeammateId !== null || selectedPhaseId !== null;

  const clearAllFilters = () => {
    setSelectedTeammateId(null);
    setSelectedPhaseId(null);
  };

  const selectedTeammate = selectedTeammateId
    ? mission.roster.find((m) => m.id === selectedTeammateId) ?? null
    : null;

  const rosterGridCols =
    mission.roster.length >= 4
      ? 'lg:grid-cols-4'
      : mission.roster.length === 3
        ? 'lg:grid-cols-3'
        : 'lg:grid-cols-2';

  const taskGridCols = selectedTeammateId
    ? 'lg:grid-cols-2'
    : mission.roster.length >= 4
      ? 'lg:grid-cols-4'
      : mission.roster.length === 3
        ? 'lg:grid-cols-3'
        : 'lg:grid-cols-2';

  return (
    <section
      id="panel-timeline"
      role="tabpanel"
      aria-labelledby="tab-timeline"
      className="space-y-6"
    >
      {/* Header + Teammate Summary Strip */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Parallel Execution Board · {mission.durationHours}h Sprint · Click a teammate to
              filter
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
              Team Timeline & Parallel Workstreams
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Users className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span className="font-mono tabular-nums text-emerald-400">
              {completedTasks}/{totalTasks} tasks done
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-300">
              {mission.roster.length} teammates
            </span>
          </div>
        </div>

        {/* Clickable Teammate Progress Strip */}
        <div
          data-testid="teammate-strip"
          className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${rosterGridCols}`}
        >
          {mission.roster.map((member) => {
            const stats = progressByTeammateId.get(member.id) ?? {
              completedCount: 0,
              totalCount: 0,
              percentage: 0,
            };
            const isSelected = selectedTeammateId === member.id;

            return (
              <button
                key={member.id}
                type="button"
                data-testid={`teammate-card-${member.id}`}
                aria-pressed={isSelected}
                onClick={() =>
                  setSelectedTeammateId((prev) => (prev === member.id ? null : member.id))
                }
                className={`rounded-lg border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                  isSelected
                    ? 'border-emerald-500/70 bg-[#101D26] ring-1 ring-emerald-500/35'
                    : 'border-slate-800/90 bg-[#0F1522] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                        isSelected
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                          : 'border-slate-700 bg-[#151E30] text-emerald-300'
                      }`}
                    >
                      {member.initials}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold text-slate-100">
                        {member.name}
                      </h2>
                      <p className="truncate text-xs text-slate-400">{member.roleFocus}</p>
                    </div>
                  </div>
                  <span
                    data-testid={`teammate-count-${member.id}`}
                    className="shrink-0 font-mono text-xs font-semibold text-emerald-400 tabular-nums"
                  >
                    {stats.completedCount}/{stats.totalCount}
                  </span>
                </div>

                {/* Emerald Progress Bar */}
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                      style={{ width: `${stats.percentage}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {stats.percentage}%
                  </span>
                </div>

                <p className="mt-2.5 border-t border-slate-800/80 pt-2 text-xs text-slate-300">
                  {member.skills.join(' · ')}
                </p>
              </button>
            );
          })}
        </div>

        {/* Filter Bar: Teammate Clear + Phase Filter Segmented Buttons */}
        <div className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0D1320] p-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTeammateId(null)}
              aria-pressed={selectedTeammateId === null}
              className={`h-8 rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
                selectedTeammateId === null
                  ? 'border border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                  : 'border border-slate-700/80 bg-[#121927] text-slate-300 hover:border-slate-600 hover:text-slate-100'
              }`}
            >
              All Teammates
            </button>
            {selectedTeammate && (
              <span className="text-xs text-slate-400">
                Showing tasks for{' '}
                <strong className="font-semibold text-slate-100">
                  {selectedTeammate.name}
                </strong>
              </span>
            )}
          </div>

          <div
            role="group"
            aria-label="Filter timeline by phase"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setSelectedPhaseId(null)}
              aria-pressed={selectedPhaseId === null}
              className={`h-8 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
                selectedPhaseId === null
                  ? 'border border-slate-600 bg-[#182235] text-slate-50'
                  : 'border border-transparent bg-transparent text-slate-400 hover:bg-[#121927] hover:text-slate-200'
              }`}
            >
              All Phases
            </button>
            {mission.phases.map((phase) => {
              const active = selectedPhaseId === phase.id;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => setSelectedPhaseId(active ? null : phase.id)}
                  aria-pressed={active}
                  className={`h-8 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500 ${
                    active
                      ? 'border border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                      : 'border border-transparent bg-transparent text-slate-400 hover:bg-[#121927] hover:text-slate-200'
                  }`}
                >
                  {phase.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Global Empty Filter State when Active Filters Match Zero Tasks */}
      {hasActiveFilter && visibleTaskCount === 0 && (
        <div
          data-testid="timeline-empty-filter"
          className="flex flex-col items-center justify-between gap-3 rounded-lg border border-dashed border-amber-500/40 bg-[#14141D] px-5 py-6 text-center sm:flex-row sm:text-left"
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-100">
              No tasks in this filter
            </p>
            <p className="text-xs text-slate-400">
              {selectedTeammate
                ? `${selectedTeammate.name} currently has no tasks matching the selected phase filter.`
                : 'No tasks match the active timeline filter.'}
            </p>
          </div>
          <button
            type="button"
            data-testid="timeline-show-all-button"
            onClick={clearAllFilters}
            className="inline-flex h-9 shrink-0 items-center rounded-md border border-emerald-500/55 bg-emerald-600/20 px-3.5 text-xs font-semibold text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-600/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            Show All Tasks
          </button>
        </div>
      )}

      {/* Time-Boxed Phases */}
      <div className="space-y-4">
        {visiblePhases.map((phase) => {
          const fullPhase =
            mission.phases.find((p) => p.id === phase.id) ?? phase;
          const phaseStats = computePhaseProgress(fullPhase);
          const isFreezePhase = phase.order === 4;

          return (
            <div
              key={phase.id}
              data-testid={`timeline-phase-${phase.order}`}
              className="rounded-lg border border-slate-800/90 bg-[#0D1320]"
            >
              {/* Phase Header with Monospaced Hour Range & Completion Summary */}
              <div className="flex flex-col justify-between gap-3 border-b border-slate-800/90 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isFreezePhase ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      Phase 0{phase.order}
                    </span>
                    <h2 className="text-base font-semibold text-slate-100">{phase.name}</h2>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">{phase.objective}</p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5 self-start sm:self-center">
                  <div className="flex items-center gap-2 rounded border border-slate-800 bg-[#121927] px-2.5 py-1">
                    <span
                      data-testid={`phase-progress-${phase.order}`}
                      className="font-mono text-xs font-semibold text-emerald-400 tabular-nums whitespace-nowrap"
                    >
                      {phaseStats.completedCount}/{phaseStats.totalCount} DONE
                    </span>
                    <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-200"
                        style={{ width: `${phaseStats.percentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 rounded border border-slate-800 bg-[#121927] px-2.5 py-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums whitespace-nowrap">
                      {phase.windowLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Phase Tasks Grid or Empty Filter State */}
              {phase.tasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-6 text-center text-xs text-slate-400 sm:px-5">
                  <p>
                    {selectedTeammate
                      ? `No tasks in this filter for ${selectedTeammate.name} during ${phase.name}.`
                      : `No tasks scheduled in ${phase.name} yet.`}
                  </p>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex h-7 items-center rounded border border-slate-700 bg-[#121927] px-2.5 text-[11px] font-medium text-emerald-300 transition-colors hover:border-emerald-500/50 hover:text-emerald-200"
                    >
                      Show All Tasks
                    </button>
                  )}
                </div>
              ) : (
                <div
                  className={`grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5 ${taskGridCols}`}
                >
                  {phase.tasks.map((task) => (
                    <TimelineTaskCard
                      key={task.id}
                      task={task}
                      roster={mission.roster}
                      onToggleDone={() => onToggleTaskDone(phase.id, task.id)}
                      onReassign={(newTeammateId) =>
                        onReassignTask(phase.id, task.id, newTeammateId)
                      }
                      onDelete={() => onDeleteTask(phase.id, task.id)}
                    />
                  ))}
                </div>
              )}

              {/* Quick Add Task Inline Composer */}
              <AddTimelineTaskForm
                phaseId={phase.id}
                phaseName={phase.name}
                phaseWindowLabel={phase.windowLabel}
                roster={mission.roster}
                defaultTeammateId={selectedTeammateId ?? mission.roster[0].id}
                onAddTask={(input) => onAddTask(phase.id, input)}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
