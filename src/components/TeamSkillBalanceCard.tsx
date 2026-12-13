import { AlertTriangle, CheckCircle2, Gauge, ShieldAlert } from 'lucide-react';
import type { TeamBalanceAssessment } from '../types/mission';

interface TeamSkillBalanceCardProps {
  assessment: TeamBalanceAssessment;
}

export function TeamSkillBalanceCard({
  assessment,
}: TeamSkillBalanceCardProps) {
  const { mix, tone, headline, detail, secondaryWarnings } = assessment;
  const denom = Math.max(mix.totalTeammates, 1);

  const codingPct = Math.round((mix.codingCount / denom) * 100);
  const designPct = Math.round((mix.designCount / denom) * 100);
  const pitchPct = Math.round((mix.pitchCount / denom) * 100);

  const toneBox =
    tone === 'emerald'
      ? 'border-emerald-500/45 bg-emerald-950/25 text-emerald-100'
      : tone === 'amber'
        ? 'border-amber-500/50 bg-amber-950/25 text-amber-100'
        : 'border-slate-700/80 bg-[#121927] text-slate-200';

  const toneHeadline =
    tone === 'emerald'
      ? 'text-emerald-300'
      : tone === 'amber'
        ? 'text-amber-300'
        : 'text-slate-300';

  const ToneIcon =
    tone === 'emerald'
      ? CheckCircle2
      : tone === 'amber'
        ? AlertTriangle
        : Gauge;

  return (
    <div
      data-testid="skill-balance-card"
      data-tone={tone}
      className="rounded-lg border border-slate-800/90 bg-[#0F1522] p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div>
          <p className="text-[11px] font-medium text-slate-400">
            Zero-API Live Diagnostic
          </p>
          <h2 className="mt-0.5 text-sm font-semibold text-slate-100">
            Team Skill Balance & Scope Risk
          </h2>
        </div>
        <Gauge className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
      </div>

      {/* Key Metrics */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-md border border-slate-800 bg-[#121927] p-3">
          <p className="text-[11px] text-slate-400">Roster Size</p>
          <p
            data-testid="balance-team-size"
            className="mt-1 font-mono text-lg font-semibold text-slate-100 tabular-nums"
          >
            {mix.totalTeammates}
            <span className="ml-1 text-xs font-normal text-slate-400">
              ({mix.skilledTeammates} tagged)
            </span>
          </p>
        </div>

        <div className="rounded-md border border-slate-800 bg-[#121927] p-3">
          <p className="text-[11px] text-slate-400">Sprint Clock</p>
          <p
            data-testid="balance-hours"
            className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
              mix.durationHours !== null && mix.durationHours <= 12
                ? 'text-amber-300'
                : 'text-slate-100'
            }`}
          >
            {mix.durationHours !== null ? `${mix.durationHours}h` : '—'}
          </p>
        </div>
      </div>

      {/* Skill Mix Breakdown */}
      <div className="mt-4 space-y-3 border-t border-slate-800/80 pt-4">
        <p className="text-xs font-medium text-slate-300">
          Workstream Coverage
        </p>

        <div className="space-y-2.5 text-xs">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Coding / Build</span>
              <span
                data-testid="mix-coding-count"
                className="font-mono font-semibold text-slate-200 tabular-nums"
              >
                {mix.codingCount}/{mix.totalTeammates}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  mix.codingCount > 0 ? 'bg-emerald-500' : 'bg-slate-600'
                }`}
                style={{ width: `${codingPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Design / UI</span>
              <span
                data-testid="mix-design-count"
                className="font-mono font-semibold text-slate-200 tabular-nums"
              >
                {mix.designCount}/{mix.totalTeammates}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-200"
                style={{ width: `${designPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Pitch / Video / Research</span>
              <span
                data-testid="mix-pitch-count"
                className="font-mono font-semibold text-slate-200 tabular-nums"
              >
                {mix.pitchCount}/{mix.totalTeammates}
              </span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-200"
                style={{ width: `${pitchPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Tactical Assessment Callout */}
      <div className={`mt-4 rounded-md border p-3.5 ${toneBox}`}>
        <div className="flex items-center gap-2">
          <ToneIcon className={`h-4 w-4 shrink-0 ${toneHeadline}`} aria-hidden="true" />
          <p className={`text-xs font-semibold ${toneHeadline}`}>{headline}</p>
        </div>
        <p
          data-testid="balance-tactical-detail"
          className="mt-1.5 text-xs leading-relaxed text-slate-200"
        >
          {detail}
        </p>

        {secondaryWarnings.length > 0 && (
          <ul className="mt-2.5 space-y-1.5 border-t border-amber-500/25 pt-2.5">
            {secondaryWarnings.map((warning) => (
              <li
                key={warning}
                className="flex items-start gap-1.5 text-[11px] leading-relaxed text-amber-200/90"
              >
                <ShieldAlert
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                  aria-hidden="true"
                />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
