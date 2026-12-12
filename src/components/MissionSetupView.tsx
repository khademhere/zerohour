import { Check, Clock, Info, Layers, Users } from 'lucide-react';
import type { DemoMission } from '../types/mission';
import { calculateShipReadiness, formatCountdown } from '../utils/missionLogic';

interface MissionSetupViewProps {
  missions: DemoMission[];
  activeMission: DemoMission;
  onSelectMission: (missionId: string) => void;
}

export function MissionSetupView({
  missions,
  activeMission,
  onSelectMission,
}: MissionSetupViewProps) {
  const activeReadiness = calculateShipReadiness(activeMission.scopeItems);
  const killCount = activeMission.scopeItems.filter((i) => i.bucket === 'kill').length;
  const stretchCount = activeMission.scopeItems.filter((i) => i.bucket === 'stretch').length;

  return (
    <section
      id="panel-setup"
      role="tabpanel"
      aria-labelledby="tab-setup"
      className="space-y-8"
    >
      {/* Active Mission Overview */}
      <div className="space-y-5">
        <div className="border-b border-slate-800/80 pb-4">
          <p className="text-xs font-medium text-slate-400">
            Active Demo Configuration · Instant Client-Side Switch
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
            Mission Setup & Scenario Library
          </h1>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-[#0F1522] p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Mission Brief */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                  {formatCountdown(activeMission.durationHours)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeMission.eventFormat}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-300 tabular-nums">
                  {activeReadiness.percentage}% Ship-Ready
                </span>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-50">
                  {activeMission.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {activeMission.problemSummary}
                </p>
              </div>

              <div className="border-t border-slate-800/80 pt-4">
                <h3 className="text-xs font-semibold text-slate-400">
                  Target Demo Outcome
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">
                  {activeMission.demoGoal}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
                <span>
                  Locked MVP:{' '}
                  <strong className="font-mono text-emerald-400 tabular-nums">
                    {activeReadiness.doneCount}/{activeReadiness.totalCount}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Stretch:{' '}
                  <strong className="font-mono text-amber-400 tabular-nums">
                    {stretchCount}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Kill-List Cuts:{' '}
                  <strong className="font-mono text-red-400 tabular-nums">
                    {killCount}
                  </strong>
                </span>
              </div>
            </div>

            {/* Active Roster */}
            <div className="border-t border-slate-800/80 pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-100">Active Team Roster</h3>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {activeMission.roster.length} members
                </span>
              </div>

              <ul className="mt-3 divide-y divide-slate-800/80">
                {activeMission.roster.map((member) => (
                  <li key={member.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-slate-100">
                        {member.name}
                      </span>
                      <span className="text-xs text-slate-400">{member.roleFocus}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {member.skills.join(' · ')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 3 One-Click Preloaded Demo Cards */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-100">
            Preloaded Demo Scenarios
          </h2>
          <p className="text-xs text-slate-400">
            Zero AI calls — switches workspace instantaneously
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {missions.map((mission) => {
            const isSelected = mission.id === activeMission.id;
            const stats = calculateShipReadiness(mission.scopeItems);
            const readinessTone =
              stats.level === 'healthy'
                ? 'text-emerald-400'
                : stats.level === 'caution'
                  ? 'text-amber-400'
                  : 'text-slate-300';

            return (
              <div
                key={mission.id}
                className={`flex flex-col justify-between rounded-lg border p-5 transition-colors ${
                  isSelected
                    ? 'border-emerald-500/50 bg-[#101A24]'
                    : 'border-slate-800/90 bg-[#0F1522] hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-200 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {mission.durationHours}h
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{mission.roster.length}</span>
                      <span aria-hidden="true">·</span>
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className={`font-mono tabular-nums ${readinessTone}`}>
                        {stats.percentage}%
                      </span>
                    </span>
                  </div>

                  <h3 className="mt-3 text-sm font-semibold text-slate-50">
                    {mission.shortLabel}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {mission.tagline}
                  </p>

                  <p className="mt-3 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                    Skills:{' '}
                    <span className="text-slate-300">
                      {mission.roster.map((r) => r.skills[0]).join(' · ')}
                    </span>
                  </p>
                </div>

                <div className="mt-4 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectMission(mission.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-md px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                      isSelected
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border border-slate-700 bg-[#151E30] text-slate-100 hover:border-slate-600 hover:bg-[#1B263B]'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>
                      {isSelected
                        ? `Active: ${mission.shortLabel}`
                        : `Load ${mission.shortLabel}`}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Custom Mission Creation Note */}
      <div className="flex items-start gap-3 rounded-lg border border-slate-800/90 bg-[#0D1320] p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
        <div className="space-y-1 text-xs leading-relaxed">
          <p className="font-semibold text-slate-200">
            Custom Mission Creation — Coming Next
          </p>
          <p className="text-slate-400">
            Stage 1 ships with 3 instant preloaded demo scenarios for zero-latency exploration.
            Entering your own hackathon prompt, custom duration, and team skill roster to
            generate a tailored war-room plan will unlock in the upcoming build stage.
          </p>
        </div>
      </div>
    </section>
  );
}
