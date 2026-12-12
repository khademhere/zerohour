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
  PersistedStage1State,
  ScopeBucket,
  ScopeItem,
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

export default function App() {
  const [state, setState] = useState<PersistedStage1State>(() =>
    loadStage1State(DEMO_MISSIONS),
  );
  const [pendingTrapPromptId, setPendingTrapPromptId] = useState<string | null>(null);

  useEffect(() => {
    saveStage1State(state);
  }, [state]);

  const resolvedMissions = useMemo<DemoMission[]>(
    () =>
      DEMO_MISSIONS.map((mission) => ({
        ...mission,
        scopeItems: state.scopeByMission[mission.id] ?? mission.scopeItems,
      })),
    [state.scopeByMission],
  );

  const activeMission = useMemo(
    () => getMissionById(resolvedMissions, state.activeMissionId),
    [resolvedMissions, state.activeMissionId],
  );

  const readiness = useMemo(
    () => calculateShipReadiness(activeMission.scopeItems),
    [activeMission],
  );

  const updateActiveScope = (updater: (current: ScopeItem[]) => ScopeItem[]) => {
    setState((prev) => {
      const missionId = prev.activeMissionId;
      const baseMission = getMissionById(DEMO_MISSIONS, missionId);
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

  const handleSelectMission = (missionId: string) => {
    setPendingTrapPromptId(null);
    setState((prev) => ({ ...prev, activeMissionId: missionId }));
  };

  const handleSelectTab = (tab: WorkspaceTab) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  };

  const handleTriggerPanic = () => {
    setState((prev) => ({ ...prev, activeTab: 'crisis' }));
  };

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

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100">
      <TopStatusBar
        missions={resolvedMissions}
        activeMission={activeMission}
        readiness={readiness}
        isCrisisActive={state.activeTab === 'crisis'}
        onSelectMission={handleSelectMission}
        onTriggerPanic={handleTriggerPanic}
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
          <TeamTimelineView mission={activeMission} />
        )}
        {state.activeTab === 'setup' && (
          <MissionSetupView
            missions={resolvedMissions}
            activeMission={activeMission}
            onSelectMission={handleSelectMission}
          />
        )}
        {state.activeTab === 'crisis' && (
          <CrisisRecoveryView
            mission={activeMission}
            readiness={readiness}
            onReturnToScope={() => handleSelectTab('scope')}
          />
        )}
      </main>
    </div>
  );
}
