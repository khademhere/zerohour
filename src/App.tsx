import { useEffect, useMemo, useState } from 'react';
import { CrisisRecoveryView } from './components/CrisisRecoveryView';
import { MissionSetupView } from './components/MissionSetupView';
import { ScopeTriageView } from './components/ScopeTriageView';
import { TeamTimelineView } from './components/TeamTimelineView';
import { TopStatusBar } from './components/TopStatusBar';
import { WorkspaceTabs } from './components/WorkspaceTabs';
import { DEMO_MISSIONS } from './data/demoMissions';
import type {
  DemoMission,
  MissionTimerState,
  PersistedStage1State,
  ScopeBucket,
  ScopeItem,
  TimelinePhase,
  WorkspaceTab,
} from './types/mission';
import { calculateShipReadiness, getMissionById } from './utils/missionLogic';
import {
  addScopeItem,
  deleteScopeItem,
  moveScopeItem,
  toggleScopeItemDone,
  updateScopeItem,
} from './utils/scopeOperations';
import { loadStage1State, saveStage1State } from './utils/storage';
import {
  addTimelineTask,
  deleteTimelineTask,
  reassignTimelineTask,
  toggleTimelineTaskDone,
} from './utils/timelineOperations';
import {
  adjustTimerBySeconds,
  createDefaultTimerState,
  getLiveRemainingSeconds,
  resetTimerToMissionDuration,
  setTimerRemainingHours,
  toggleTimerRunning,
} from './utils/timerLogic';

export default function App() {
  const [state, setState] = useState<PersistedStage1State>(() =>
    loadStage1State(DEMO_MISSIONS),
  );
  const [pendingTrapPromptId, setPendingTrapPromptId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    saveStage1State(state);
  }, [state]);

  const allBaseMissions = useMemo<DemoMission[]>(
    () => [...state.customMissions, ...DEMO_MISSIONS],
    [state.customMissions],
  );

  const resolvedMissions = useMemo<DemoMission[]>(
    () =>
      allBaseMissions.map((mission) => ({
        ...mission,
        scopeItems: state.scopeByMission[mission.id] ?? mission.scopeItems,
        phases: state.phasesByMission[mission.id] ?? mission.phases,
      })),
    [allBaseMissions, state.scopeByMission, state.phasesByMission],
  );

  const resolvedDemoMissions = useMemo<DemoMission[]>(
    () => resolvedMissions.filter((m) => !m.isCustom),
    [resolvedMissions],
  );

  const resolvedCustomMissions = useMemo<DemoMission[]>(
    () => resolvedMissions.filter((m) => Boolean(m.isCustom)),
    [resolvedMissions],
  );

  const activeMission = useMemo(
    () => getMissionById(resolvedMissions, state.activeMissionId),
    [resolvedMissions, state.activeMissionId],
  );

  const activeTimer = useMemo<MissionTimerState>(() => {
    return (
      state.timersByMission[activeMission.id] ??
      createDefaultTimerState(activeMission.durationHours, nowMs)
    );
  }, [state.timersByMission, activeMission.id, activeMission.durationHours, nowMs]);

  const liveRemainingSeconds = useMemo(
    () => getLiveRemainingSeconds(activeTimer, nowMs),
    [activeTimer, nowMs],
  );

  // Smooth 1-second tick whenever the active mission's timer is running
  useEffect(() => {
    if (!activeTimer.isRunning) {
      return;
    }
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeTimer.isRunning, activeMission.id]);

  // Cleanly stop timer state at 00:00:00 if a running clock reaches zero
  useEffect(() => {
    if (activeTimer.isRunning && liveRemainingSeconds === 0) {
      const stamp = Date.now();
      setState((prev) => ({
        ...prev,
        timersByMission: {
          ...prev.timersByMission,
          [activeMission.id]: {
            remainingSeconds: 0,
            isRunning: false,
            lastUpdatedAt: stamp,
          },
        },
      }));
    }
  }, [activeTimer.isRunning, liveRemainingSeconds, activeMission.id]);

  const readiness = useMemo(
    () => calculateShipReadiness(activeMission.scopeItems),
    [activeMission],
  );

  const updateActiveScope = (updater: (current: ScopeItem[]) => ScopeItem[]) => {
    setState((prev) => {
      const missionId = prev.activeMissionId;
      const baseList = [...prev.customMissions, ...DEMO_MISSIONS];
      const baseMission = getMissionById(baseList, missionId);
      const currentItems = prev.scopeByMission[missionId] ?? baseMission.scopeItems;
      const nextItems = updater(currentItems);

      return {
        ...prev,
        scopeByMission: {
          ...prev.scopeByMission,
          [missionId]: nextItems,
        },
      };
    });
  };

  const updateActivePhases = (updater: (current: TimelinePhase[]) => TimelinePhase[]) => {
    setState((prev) => {
      const missionId = prev.activeMissionId;
      const baseList = [...prev.customMissions, ...DEMO_MISSIONS];
      const baseMission = getMissionById(baseList, missionId);
      const currentPhases = prev.phasesByMission[missionId] ?? baseMission.phases;
      const nextPhases = updater(currentPhases);

      return {
        ...prev,
        phasesByMission: {
          ...prev.phasesByMission,
          [missionId]: nextPhases,
        },
      };
    });
  };

  const updateActiveTimer = (
    updater: (current: MissionTimerState, stamp: number) => MissionTimerState,
  ) => {
    const stamp = Date.now();
    setNowMs(stamp);
    setState((prev) => {
      const missionId = prev.activeMissionId;
      const baseList = [...prev.customMissions, ...DEMO_MISSIONS];
      const baseMission = getMissionById(baseList, missionId);
      const currentTimer =
        prev.timersByMission[missionId] ??
        createDefaultTimerState(baseMission.durationHours, stamp);

      return {
        ...prev,
        timersByMission: {
          ...prev.timersByMission,
          [missionId]: updater(currentTimer, stamp),
        },
      };
    });
  };

  const handleSelectMission = (missionId: string) => {
    setPendingTrapPromptId(null);
    setNowMs(Date.now());
    setState((prev) => ({ ...prev, activeMissionId: missionId }));
  };

  const handleCustomMissionCreated = (newMission: DemoMission) => {
    const stamp = Date.now();
    setPendingTrapPromptId(null);
    setNowMs(stamp);
    setState((prev) => {
      const nextCustomMissions = [
        newMission,
        ...prev.customMissions.filter((m) => m.id !== newMission.id),
      ].slice(0, 10);

      return {
        ...prev,
        activeMissionId: newMission.id,
        activeTab: 'scope',
        customMissions: nextCustomMissions,
        scopeByMission: {
          ...prev.scopeByMission,
          [newMission.id]: newMission.scopeItems,
        },
        phasesByMission: {
          ...prev.phasesByMission,
          [newMission.id]: newMission.phases,
        },
        timersByMission: {
          ...prev.timersByMission,
          [newMission.id]: createDefaultTimerState(newMission.durationHours, stamp),
        },
      };
    });
  };

  const handleSelectTab = (tab: WorkspaceTab) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  };

  const handleTriggerPanic = () => {
    setState((prev) => ({ ...prev, activeTab: 'crisis' }));
  };

  // Scope Triage handlers
  const handleToggleDone = (itemId: string) => {
    updateActiveScope((items) => toggleScopeItemDone(items, itemId));
  };

  const handleMoveItem = (itemId: string, targetBucket: ScopeBucket) => {
    const preview = moveScopeItem(activeMission.scopeItems, itemId, targetBucket);
    updateActiveScope((items) => moveScopeItem(items, itemId, targetBucket).items);
    setPendingTrapPromptId(preview.needsTrapPrompt ? itemId : null);
  };

  const handleUpdateItem = (
    itemId: string,
    updates: { title: string; description?: string; trapReason?: string },
  ) => {
    updateActiveScope((items) => updateScopeItem(items, itemId, updates));
  };

  const handleAddItem = (input: {
    bucket: ScopeBucket;
    title: string;
    description?: string;
    ownerName?: string;
    estimatedHours?: string;
    trapReason?: string;
  }) => {
    updateActiveScope((items) => addScopeItem(items, input));
  };

  const handleDeleteItem = (itemId: string) => {
    if (pendingTrapPromptId === itemId) {
      setPendingTrapPromptId(null);
    }
    updateActiveScope((items) => deleteScopeItem(items, itemId));
  };

  // Timeline handlers
  const handleToggleTimelineTask = (phaseId: string, taskId: string) => {
    updateActivePhases((phases) => toggleTimelineTaskDone(phases, phaseId, taskId));
  };

  const handleReassignTimelineTask = (
    phaseId: string,
    taskId: string,
    newTeammateId: string,
  ) => {
    updateActivePhases((phases) =>
      reassignTimelineTask(phases, phaseId, taskId, newTeammateId),
    );
  };

  const handleAddTimelineTask = (
    phaseId: string,
    input: {
      title: string;
      teammateId: string;
      deliverable?: string;
      hoursLabel?: string;
    },
  ) => {
    updateActivePhases((phases) => addTimelineTask(phases, phaseId, input));
  };

  const handleDeleteTimelineTask = (phaseId: string, taskId: string) => {
    updateActivePhases((phases) => deleteTimelineTask(phases, phaseId, taskId));
  };

  // Countdown Timer handlers
  const handleToggleTimerRunning = () => {
    updateActiveTimer((timer, stamp) => toggleTimerRunning(timer, stamp));
  };

  const handleAdjustTimerSeconds = (deltaSeconds: number) => {
    updateActiveTimer((timer, stamp) => adjustTimerBySeconds(timer, deltaSeconds, stamp));
  };

  const handleSetTimerHours = (hours: number) => {
    updateActiveTimer((timer, stamp) => setTimerRemainingHours(timer, hours, stamp));
  };

  const handleResetTimer = () => {
    updateActiveTimer((_, stamp) =>
      resetTimerToMissionDuration(activeMission.durationHours, stamp),
    );
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100">
      <TopStatusBar
        missions={resolvedMissions}
        activeMission={activeMission}
        readiness={readiness}
        remainingSeconds={liveRemainingSeconds}
        isTimerRunning={activeTimer.isRunning}
        isCrisisActive={state.activeTab === 'crisis'}
        onSelectMission={handleSelectMission}
        onTriggerPanic={handleTriggerPanic}
        onToggleTimerRunning={handleToggleTimerRunning}
        onAdjustTimerSeconds={handleAdjustTimerSeconds}
        onSetTimerHours={handleSetTimerHours}
        onResetTimer={handleResetTimer}
      />

      <WorkspaceTabs activeTab={state.activeTab} onSelectTab={handleSelectTab} />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        {state.activeTab === 'scope' && (
          <ScopeTriageView
            mission={activeMission}
            readiness={readiness}
            pendingTrapPromptId={pendingTrapPromptId}
            onToggleDone={handleToggleDone}
            onMoveItem={handleMoveItem}
            onUpdateItem={handleUpdateItem}
            onAddItem={handleAddItem}
            onDeleteItem={handleDeleteItem}
            onDismissTrapPrompt={() => setPendingTrapPromptId(null)}
          />
        )}
        {state.activeTab === 'timeline' && (
          <TeamTimelineView
            mission={activeMission}
            onToggleTaskDone={handleToggleTimelineTask}
            onReassignTask={handleReassignTimelineTask}
            onAddTask={handleAddTimelineTask}
            onDeleteTask={handleDeleteTimelineTask}
          />
        )}
        {state.activeTab === 'setup' && (
          <MissionSetupView
            demoMissions={resolvedDemoMissions}
            customMissions={resolvedCustomMissions}
            activeMission={activeMission}
            onSelectMission={handleSelectMission}
            onOpenScopeTriage={() => handleSelectTab('scope')}
            onCustomMissionCreated={handleCustomMissionCreated}
          />
        )}
        {state.activeTab === 'crisis' && (
          <CrisisRecoveryView
            mission={activeMission}
            readiness={readiness}
            remainingSeconds={liveRemainingSeconds}
            isTimerRunning={activeTimer.isRunning}
            onReturnToScope={() => handleSelectTab('scope')}
          />
        )}
      </main>
    </div>
  );
}
