import type { PhaseTask, Teammate, TimelinePhase } from '../types/mission';

export interface ProgressStats {
  completedCount: number;
  totalCount: number;
  percentage: number;
}

export interface TeammateProgress extends ProgressStats {
  teammateId: string;
}

export interface AddTimelineTaskInput {
  title: string;
  teammateId: string;
  deliverable?: string;
  hoursLabel?: string;
}

export function toggleTimelineTaskDone(
  phases: TimelinePhase[],
  phaseId: string,
  taskId: string,
): TimelinePhase[] {
  return phases.map((phase) => {
    if (phase.id !== phaseId) {
      return phase;
    }
    return {
      ...phase,
      tasks: phase.tasks.map((task) =>
        task.id === taskId ? { ...task, done: !task.done } : task,
      ),
    };
  });
}

export function reassignTimelineTask(
  phases: TimelinePhase[],
  phaseId: string,
  taskId: string,
  newTeammateId: string,
): TimelinePhase[] {
  if (!newTeammateId.trim()) {
    return phases;
  }
  return phases.map((phase) => {
    if (phase.id !== phaseId) {
      return phase;
    }
    return {
      ...phase,
      tasks: phase.tasks.map((task) =>
        task.id === taskId ? { ...task, teammateId: newTeammateId } : task,
      ),
    };
  });
}

export function addTimelineTask(
  phases: TimelinePhase[],
  phaseId: string,
  input: AddTimelineTaskInput,
  idFactory?: () => string,
): TimelinePhase[] {
  const trimmedTitle = input.title.trim();
  if (!trimmedTitle || !input.teammateId.trim()) {
    return phases;
  }

  return phases.map((phase) => {
    if (phase.id !== phaseId) {
      return phase;
    }

    const newTask: PhaseTask = {
      id:
        idFactory?.() ??
        `custom-task-${phase.order}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      teammateId: input.teammateId,
      title: trimmedTitle,
      deliverable: input.deliverable?.trim() || 'Team checkpoint deliverable',
      hoursLabel: input.hoursLabel?.trim() || phase.windowLabel,
      done: false,
    };

    return {
      ...phase,
      tasks: [...phase.tasks, newTask],
    };
  });
}

export function deleteTimelineTask(
  phases: TimelinePhase[],
  phaseId: string,
  taskId: string,
): TimelinePhase[] {
  return phases.map((phase) => {
    if (phase.id !== phaseId) {
      return phase;
    }
    return {
      ...phase,
      tasks: phase.tasks.filter((task) => task.id !== taskId),
    };
  });
}

export function computePhaseProgress(phase: TimelinePhase): ProgressStats {
  const totalCount = phase.tasks.length;
  const completedCount = phase.tasks.filter((task) => Boolean(task.done)).length;
  const percentage = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

export function computeTeammateProgress(
  roster: Teammate[],
  phases: TimelinePhase[],
): TeammateProgress[] {
  const allTasks = phases.flatMap((phase) => phase.tasks);

  return roster.map((member) => {
    const assigned = allTasks.filter((task) => task.teammateId === member.id);
    const totalCount = assigned.length;
    const completedCount = assigned.filter((task) => Boolean(task.done)).length;
    const percentage =
      totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    return {
      teammateId: member.id,
      completedCount,
      totalCount,
      percentage,
    };
  });
}

export function filterTimelinePhases(
  phases: TimelinePhase[],
  selectedTeammateId: string | null,
  selectedPhaseId: string | null,
): TimelinePhase[] {
  return phases
    .filter((phase) => !selectedPhaseId || phase.id === selectedPhaseId)
    .map((phase) => ({
      ...phase,
      tasks: selectedTeammateId
        ? phase.tasks.filter((task) => task.teammateId === selectedTeammateId)
        : phase.tasks,
    }));
}
