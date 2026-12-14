import { useEffect, useMemo, useState } from 'react';
import { CrisisRecoveryView } from './components/CrisisRecoveryView';
import { CrisisTriggerModal } from './components/CrisisTriggerModal';
import { MissionSetupView } from './components/MissionSetupView';
import { ResetDataModal } from './components/ResetDataModal';
import { ScopeTriageView } from './components/ScopeTriageView';
import { SprintBriefExportModal } from './components/SprintBriefExportModal';
import { TeamTimelineView } from './components/TeamTimelineView';
import { TopStatusBar } from './components/TopStatusBar';
import { WorkspaceTabs } from './components/WorkspaceTabs';
import { DEMO_MISSIONS } from './data/demoMissions';
import { getInstantDemoPivotPlan } from './data/demoPivots';
import type {
  DemoMission,
  MissionPanicState,
  MissionTimerState,
  PersistedStage1State,
  ScopeBucket,
  ScopeItem,
  TimelinePhase,
  WorkspaceTab,
} from './types/mission';
import { calculateShipReadiness, getMissionById } from './utils/missionLogic';
import { generateLiveSurvivalPivot } from './utils/panicApi';
import {
  activatePanicMode,
  createDefaultPanicState,
  reactivateLastPivot,
  standDownPanicMode,
  toggleFallbackStep,
} from './utils/panicLogic';
import {
  buildFreshWorkspaceState,
  resetActiveDemoInState,
} from './utils/resetOperations';
import {
  addScopeItem,
  deleteScopeItem,
  moveScopeItem,
  toggleScopeItemDone,
  updateScopeItem,
} from './utils/scopeOperations';
import {
  clearAllSavedStorage,
  loadStage1State,
  saveStage1State,
} from './utils/storage';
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

  // Stage 6–8 Modal & Reset states
  const [isCrisisModalOpen, setIsCrisisModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [isGeneratingPivot, setIsGeneratingPivot] = useState(false);
  const [pivotError, setPivotError] = useState<string | null>(null);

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

  const activePanicState = useMemo<MissionPanicState>(
    () => state.panicByMission[activeMission.id] ?? createDefaultPanicState(),
    [state.panicByMission, activeMission.id],
  );

  const isPanicModeActive =
    activePanicState.isActive && activePanicState.pivotPlan !== null;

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
    setPivotError(null);
    if (!isGeneratingPivot) {
      setIsCrisisModalOpen(false);
    }
    setNowMs(Date.now());
    setState((prev) => ({ ...prev, activeMissionId: missionId }));
  };

  const handleCustomMissionCreated = (newMission: DemoMission) => {
    const stamp = Date.now();
    setPendingTrapPromptId(null);
    setPivotError(null);
    setIsCrisisModalOpen(false);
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

  // Panic Mode handlers
  const handleOpenPanicTrigger = () => {
    setPivotError(null);
    setIsCrisisModalOpen(true);
  };

  const handleTriggerInstantPivot = (crisisSummary: string) => {
    const plan = getInstantDemoPivotPlan(activeMission, crisisSummary);
    const missionId = activeMission.id;
    setPivotError(null);
    setIsCrisisModalOpen(false);
    setState((prev) => ({
      ...prev,
      activeTab: 'crisis',
      panicByMission: {
        ...prev.panicByMission,
        [missionId]: activatePanicMode(crisisSummary, plan),
      },
    }));
  };

  const handleTriggerLivePivot = async (crisisSummary: string) => {
    if (isGeneratingPivot) return;
    const targetMission = activeMission;
    const remainingSnapshot = liveRemainingSeconds;

    setIsGeneratingPivot(true);
    setPivotError(null);

    try {
      const plan = await generateLiveSurvivalPivot(
        targetMission,
        remainingSnapshot,
        crisisSummary,
      );
      setIsCrisisModalOpen(false);
      setState((prev) => ({
        ...prev,
        activeMissionId: targetMission.id,
        activeTab: 'crisis',
        panicByMission: {
          ...prev.panicByMission,
          [targetMission.id]: activatePanicMode(crisisSummary, plan),
        },
      }));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to generate Survival Pivot right now. Retry Pivot or load the instant fallback.';
      setPivotError(message);
    } finally {
      setIsGeneratingPivot(false);
    }
  };

  const handleStandDownPanic = () => {
    const missionId = activeMission.id;
    setPivotError(null);
    setState((prev) => ({
      ...prev,
      panicByMission: {
        ...prev.panicByMission,
        [missionId]: standDownPanicMode(prev.panicByMission[missionId]),
      },
    }));
  };

  const handleReactivateLastPivot = () => {
    const missionId = activeMission.id;
    setPivotError(null);
    setState((prev) => ({
      ...prev,
      panicByMission: {
        ...prev.panicByMission,
        [missionId]: reactivateLastPivot(prev.panicByMission[missionId]),
      },
    }));
  };

  const handleToggleFallbackStep = (stepId: string) => {
    const missionId = activeMission.id;
    setState((prev) => ({
      ...prev,
      panicByMission: {
        ...prev.panicByMission,
        [missionId]: toggleFallbackStep(prev.panicByMission[missionId], stepId),
      },
    }));
  };

  // Scope Triage handlers (guard Stretch column while Panic Mode is active)
  const handleToggleDone = (itemId: string) => {
    const item = activeMission.scopeItems.find((i) => i.id === itemId);
    if (isPanicModeActive && item?.bucket === 'stretch') {
      return;
    }
    updateActiveScope((items) => toggleScopeItemDone(items, itemId));
  };

  const handleMoveItem = (itemId: string, targetBucket: ScopeBucket) => {
    const item = activeMission.scopeItems.find((i) => i.id === itemId);
    if (isPanicModeActive && (item?.bucket === 'stretch' || targetBucket === 'stretch')) {
      return;
    }
    const preview = moveScopeItem(activeMission.scopeItems, itemId, targetBucket);
    updateActiveScope((items) => moveScopeItem(items, itemId, targetBucket).items);
    setPendingTrapPromptId(preview.needsTrapPrompt ? itemId : null);
  };

  const handleUpdateItem = (
    itemId: string,
    updates: { title: string; description?: string; trapReason?: string },
  ) => {
    const item = activeMission.scopeItems.find((i) => i.id === itemId);
    if (isPanicModeActive && item?.bucket === 'stretch') {
      return;
    }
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
    if (isPanicModeActive && input.bucket === 'stretch') {
      return;
    }
    updateActiveScope((items) => addScopeItem(items, input));
  };

  const handleDeleteItem = (itemId: string) => {
    const item = activeMission.scopeItems.find((i) => i.id === itemId);
    if (isPanicModeActive && item?.bucket === 'stretch') {
      return;
    }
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

  // Reset / Clear Saved Data handlers
  const handleResetActiveDemo = () => {
    const stamp = Date.now();
    setPendingTrapPromptId(null);
    setPivotError(null);
    setIsResetModalOpen(false);
    setNowMs(stamp);
    setState((prev) => resetActiveDemoInState(prev, DEMO_MISSIONS, stamp));
  };

  const handleClearAllData = () => {
    const stamp = Date.now();
    clearAllSavedStorage();
    setPendingTrapPromptId(null);
    setPivotError(null);
    setIsCrisisModalOpen(false);
    setIsExportModalOpen(false);
    setIsResetModalOpen(false);
    setNowMs(stamp);
    setResetSignal((prev) => prev + 1);
    setState(buildFreshWorkspaceState(DEMO_MISSIONS, stamp));
  };

  return (
    <div
      className={`min-h-screen text-slate-100 transition-colors ${
        isPanicModeActive ? 'bg-[#0C090E]' : 'bg-[#090D16]'
      }`}
    >
      <TopStatusBar
        missions={resolvedMissions}
        activeMission={activeMission}
        readiness={readiness}
        remainingSeconds={liveRemainingSeconds}
        isTimerRunning={activeTimer.isRunning}
        isCrisisActive={state.activeTab === 'crisis'}
        isPanicModeActive={isPanicModeActive}
        activeCrisisSummary={
          activePanicState.selectedCrisis || activePanicState.pivotPlan?.crisisSummary || ''
        }
        onSelectMission={handleSelectMission}
        onTriggerPanic={handleOpenPanicTrigger}
        onStandDownPanic={handleStandDownPanic}
        onOpenCrisisTab={() => handleSelectTab('crisis')}
        onOpenExportBrief={() => setIsExportModalOpen(true)}
        onOpenResetModal={() => setIsResetModalOpen(true)}
        onToggleTimerRunning={handleToggleTimerRunning}
        onAdjustTimerSeconds={handleAdjustTimerSeconds}
        onSetTimerHours={handleSetTimerHours}
        onResetTimer={handleResetTimer}
      />

      <WorkspaceTabs
        activeTab={state.activeTab}
        isPanicModeActive={isPanicModeActive}
        onSelectTab={handleSelectTab}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
        {state.activeTab === 'scope' && (
          <ScopeTriageView
            mission={activeMission}
            readiness={readiness}
            pendingTrapPromptId={pendingTrapPromptId}
            isPanicModeActive={isPanicModeActive}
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
            resetSignal={resetSignal}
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
            panicState={activePanicState}
            isGeneratingPivot={isGeneratingPivot}
            pivotError={pivotError}
            onTriggerLivePivot={handleTriggerLivePivot}
            onTriggerInstantPreview={handleTriggerInstantPivot}
            onClearPivotError={() => setPivotError(null)}
            onStandDownPanic={handleStandDownPanic}
            onReactivateLastPivot={handleReactivateLastPivot}
            onToggleFallbackStep={handleToggleFallbackStep}
            onOpenChangeCrisisModal={handleOpenPanicTrigger}
            onOpenExportBrief={() => setIsExportModalOpen(true)}
            onReturnToScope={() => handleSelectTab('scope')}
          />
        )}
      </main>

      <CrisisTriggerModal
        isOpen={isCrisisModalOpen}
        mission={activeMission}
        initialCrisis={activePanicState.selectedCrisis}
        isGenerating={isGeneratingPivot}
        errorMessage={pivotError}
        onClose={() => {
          if (!isGeneratingPivot) {
            setIsCrisisModalOpen(false);
          }
        }}
        onTriggerLivePivot={handleTriggerLivePivot}
        onTriggerInstantPreview={handleTriggerInstantPivot}
        onClearError={() => setPivotError(null)}
      />

      <SprintBriefExportModal
        isOpen={isExportModalOpen}
        mission={activeMission}
        readiness={readiness}
        remainingSeconds={liveRemainingSeconds}
        panicState={activePanicState}
        onClose={() => setIsExportModalOpen(false)}
      />

      <ResetDataModal
        isOpen={isResetModalOpen}
        activeMission={activeMission}
        customMissionCount={resolvedCustomMissions.length}
        onClose={() => setIsResetModalOpen(false)}
        onResetActiveDemo={handleResetActiveDemo}
        onClearAllData={handleClearAllData}
      />
    </div>
  );
}
