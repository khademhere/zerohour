import { ArrowRight, Check, Clock, Layers, Users, Zap } from 'lucide-react';
import type { DemoMission } from '../types/mission';
import { calculateShipReadiness } from '../utils/missionLogic';

interface PreloadedDemosStripProps {
  missions: DemoMission[];
  activeMissionId: string;
  onSelectMission: (missionId: string) => void;
  onOpenScopeTriage: () => void;
}

export function PreloadedDemosStrip({
  missions,
  activeMissionId,
  onSelectMission,
  onOpenScopeTriage,
}: PreloadedDemosStripProps) {
  return (
    <div
      data-testid="preloaded-demos-strip"
      className="rounded-lg border border-slate-800/90 bg-[#0D1320] p-4 sm:p-5"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-slate-800/80 pb-3.5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-100">
              Instant Preloaded Demos (Zero API Calls)
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Click any scenario to load its full Scope Triage board, timeline, and clock immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenScopeTriage}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-md border border-slate-700 bg-[#151E30] px-3.5 text-xs font-semibold text-slate-100 transition-colors hover:border-emerald-500/50 hover:bg-[#192438] hover:text-emerald-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 sm:self-center"
        >
          <span>Open Scope Triage</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-3 lg:grid-cols-3">
        {missions.map((mission) => {
          const isActive = mission.id === activeMissionId;
          const stats = calculateShipReadiness(mission.scopeItems);
          const readinessTone =
            stats.level === 'healthy'
              ? 'text-emerald-400'
              : stats.level === 'caution'
                ? 'text-amber-400'
                : 'text-slate-300';

          return (
            <button
              key={mission.id}
              type="button"
              data-testid={`demo-card-${mission.id}`}
              aria-pressed={isActive}
              onClick={() => onSelectMission(mission.id)}
              className={`group flex flex-col justify-between rounded-md border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                isActive
                  ? 'border-emerald-500/65 bg-[#101C26] ring-1 ring-emerald-500/25'
                  : 'border-slate-800/90 bg-[#121927] hover:border-slate-700 hover:bg-[#151F31]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-200 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {mission.durationHours}h
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{mission.roster.length}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Layers className="h-3 w-3" aria-hidden="true" />
                      <span className={`font-mono tabular-nums ${readinessTone}`}>
                        {stats.percentage}%
                      </span>
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                        Active
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="mt-2 text-sm font-semibold text-slate-50">
                  {mission.shortLabel}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                  {mission.tagline}
                </p>
              </div>

              <p className="mt-2.5 border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                <span className="text-slate-500">Crew: </span>
                <span className="text-slate-300">
                  {mission.roster.map((r) => r.skills[0]).join(' · ')}
                </span>
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
