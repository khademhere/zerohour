import { CheckCircle2, Clock, Cpu, Users } from 'lucide-react';
import type { ValidatedMissionBrief } from '../types/mission';

interface ValidatedBriefCardProps {
  brief: ValidatedMissionBrief;
}

export function ValidatedBriefCard({ brief }: ValidatedBriefCardProps) {
  return (
    <div
      data-testid="validated-brief-card"
      role="status"
      aria-live="polite"
      className="rounded-lg border border-emerald-500/55 bg-[#0E1C22] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-emerald-500/25 pb-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-emerald-200">
            Mission Brief Validated & Locked
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
          <Cpu className="h-3 w-3" aria-hidden="true" />
          Ready for Gemini Flash Engine — Stage 5
        </span>
      </div>

      <div className="mt-3.5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm font-semibold text-slate-50">
            {brief.resolvedTitle}
          </p>
          {brief.isAutoSuggestedTitle && (
            <span className="font-mono text-[10px] text-slate-400">
              Auto-suggested title
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-emerald-300 tabular-nums">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {brief.durationHours}h clock
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-slate-300 tabular-nums">
            <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {brief.roster.length}{' '}
            {brief.roster.length === 1 ? 'teammate' : 'teammates'}
          </span>
        </div>

        <p className="rounded border border-slate-800/90 bg-[#0B111C] p-3 text-xs leading-relaxed text-slate-300">
          {brief.concept}
        </p>

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-400">
            Locked Roster Skill Breakdown
          </p>
          <ul className="space-y-1.5">
            {brief.roster.map((member) => (
              <li
                key={member.id}
                className="flex flex-wrap items-baseline justify-between gap-1 rounded border border-slate-800/80 bg-[#0D1422] px-2.5 py-2 text-xs"
              >
                <span className="font-semibold text-slate-100">
                  {member.name}
                </span>
                <span className="text-slate-300">
                  {member.skills.join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t border-emerald-500/20 pt-2.5 text-[11px] leading-relaxed text-slate-400">
          Zero AI calls used in Stage 4. In Stage 5, clicking Generate War-Room Plan will send this validated brief to Gemini Flash to populate a custom Scope Triage board and Team Timeline.
        </p>
      </div>
    </div>
  );
}
