import type {
  DemoMission,
  MissionPanicState,
  ShipReadiness,
} from '../types/mission';
import { computeFallbackProgress } from './panicLogic';
import { formatSecondsHMS } from './timerLogic';

export type BriefFormatStyle = 'markdown' | 'chat';

export interface SprintBriefInput {
  mission: DemoMission;
  readiness: ShipReadiness;
  remainingSeconds: number;
  panicState: MissionPanicState;
  format?: BriefFormatStyle;
}

export function slugifyProjectName(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/g, '');

  return cleaned || 'zerohour';
}

export function getExportFilename(
  title: string,
  extension: 'md' | 'txt',
): string {
  return `${slugifyProjectName(title)}-sprint-brief.${extension}`;
}

function getTeammateNameMap(mission: DemoMission): Map<string, string> {
  const map = new Map<string, string>();
  for (const member of mission.roster) {
    map.set(member.id, member.name);
  }
  return map;
}

export function compileSprintBriefMarkdown(input: SprintBriefInput): string {
  const {
    mission,
    readiness,
    remainingSeconds,
    panicState,
    format = 'markdown',
  } = input;

  const isChat = format === 'chat';
  const modeLabel = mission.isCustom ? 'Custom AI Mission' : 'Preloaded Demo';
  const remainingClock = formatSecondsHMS(remainingSeconds);
  const isPanicActive = panicState.isActive && panicState.pivotPlan !== null;
  const pivotPlan = isPanicActive ? panicState.pivotPlan : null;

  const lockedItems = mission.scopeItems.filter((item) => item.bucket === 'locked');
  const stretchItems = mission.scopeItems.filter((item) => item.bucket === 'stretch');
  const killItems = mission.scopeItems.filter((item) => item.bucket === 'kill');
  const teammateById = getTeammateNameMap(mission);

  const lines: string[] = [];

  // 1. Header Metadata
  if (isChat) {
    lines.push(`*ZEROHOUR SPRINT BRIEF — ${mission.title}*`);
    lines.push(
      `Mode: ${modeLabel} | Time Left: ${remainingClock} | Ship-Readiness: ${readiness.percentage}% (${readiness.doneCount}/${readiness.totalCount} MVP done)`,
    );
  } else {
    lines.push(`# ZeroHour Sprint Brief — ${mission.title}`);
    lines.push('');
    lines.push(`- **Mode:** ${modeLabel}`);
    lines.push(`- **Live Time Remaining:** \`${remainingClock}\``);
    lines.push(
      `- **Ship-Readiness:** \`${readiness.percentage}%\` (${readiness.doneCount}/${readiness.totalCount} Locked MVP items complete — ${readiness.label})`,
    );
    lines.push(`- **Sprint Format:** ${mission.eventFormat}`);
  }
  lines.push('');

  // 2. Conditional Active Panic Alert (Pinned at Very Top When Active)
  if (isPanicActive && pivotPlan) {
    const crisisText = panicState.selectedCrisis || pivotPlan.crisisSummary;
    const progress = computeFallbackProgress(pivotPlan);

    if (isChat) {
      lines.push('🚨 *ZEROHOUR PANIC MODE ACTIVE* 🚨');
      lines.push(`*Active Emergency:* ${crisisText}`);
      lines.push(`*Directive:* ${pivotPlan.headline}`);
      lines.push('');
      lines.push('*KEEP LIVE (Must Work for Judges):*');
      for (const item of pivotPlan.keepLive) {
        lines.push(`• *${item.feature}* — ${item.reason}`);
      }
      lines.push('');
      lines.push('*FAKE / MOCK CLEANLY RIGHT NOW:*');
      for (const item of pivotPlan.mockCleanly) {
        lines.push(`• *${item.feature}* — ${item.reason}`);
      }
      lines.push('');
      lines.push(
        `*FALLBACK DEMO CHECKLIST (${progress.doneCount}/${progress.totalCount} done):*`,
      );
      for (const step of pivotPlan.fallbackSteps) {
        const mark = step.done ? '[x]' : '[ ]';
        const owner = step.ownerHint ? ` (${step.ownerHint})` : '';
        lines.push(`${mark} *${step.title}*${owner} — ${step.detail}`);
      }
      lines.push('');
      lines.push('*JUDGE-PROOF Q&A TALKING POINTS:*');
      for (const qa of pivotPlan.judgeQA) {
        lines.push(`• *Q:* ${qa.question}`);
        lines.push(`  *A:* ${qa.answer}`);
      }
      lines.push('');
      lines.push('---');
      lines.push('');
    } else {
      lines.push('## 🚨 ZEROHOUR PANIC MODE ACTIVE');
      lines.push('');
      lines.push(`> **Active Emergency:** ${crisisText}`);
      lines.push(`> **Survival Directive:** ${pivotPlan.headline}`);
      lines.push('');
      lines.push('### Keep Live (Must Work for Judges)');
      for (const item of pivotPlan.keepLive) {
        lines.push(`- **${item.feature}** — ${item.reason}`);
      }
      lines.push('');
      lines.push('### Fake / Mock Cleanly Right Now');
      for (const item of pivotPlan.mockCleanly) {
        lines.push(`- **${item.feature}** — ${item.reason}`);
      }
      lines.push('');
      lines.push(
        `### Fallback Demo Checklist (${progress.doneCount}/${progress.totalCount} Done)`,
      );
      for (const step of pivotPlan.fallbackSteps) {
        const box = step.done ? '[x]' : '[ ]';
        const owner = step.ownerHint ? ` _(${step.ownerHint})_` : '';
        lines.push(`- ${box} **${step.title}**${owner} — ${step.detail}`);
      }
      lines.push('');
      lines.push('### Judge-Proof Q&A Talking Points');
      for (const qa of pivotPlan.judgeQA) {
        lines.push(`- **Q:** ${qa.question}`);
        lines.push(`  - **A:** ${qa.answer}`);
      }
      lines.push('');
      lines.push('---');
      lines.push('');
    }
  }

  // 3. Team Roster & Skill Mix
  if (isChat) {
    lines.push('*TEAM ROSTER & SKILL MIX*');
    for (const member of mission.roster) {
      lines.push(`• *${member.name}* (${member.roleFocus}) — ${member.skills.join(', ')}`);
    }
  } else {
    lines.push('## Team Roster & Skill Mix');
    for (const member of mission.roster) {
      lines.push(
        `- **${member.name}** (${member.roleFocus}): ${member.skills.join(', ')}`,
      );
    }
  }
  lines.push('');

  // 4. Locked MVP (Must-Ship)
  if (isChat) {
    lines.push(
      `*LOCKED MVP (MUST-SHIP — ${readiness.doneCount}/${readiness.totalCount} DONE)*`,
    );
    if (lockedItems.length === 0) {
      lines.push('• No Locked MVP items defined.');
    } else {
      for (const item of lockedItems) {
        const mark = item.done ? '[x]' : '[ ]';
        lines.push(
          `${mark} *${item.title}* (${item.ownerName} · ${item.estimatedHours})`,
        );
      }
    }
  } else {
    lines.push(
      `## Locked MVP (Must-Ship — ${readiness.doneCount}/${readiness.totalCount} Done)`,
    );
    if (lockedItems.length === 0) {
      lines.push('- _No Locked MVP items currently listed._');
    } else {
      for (const item of lockedItems) {
        const box = item.done ? '[x]' : '[ ]';
        lines.push(
          `- ${box} **${item.title}** — Owner: ${item.ownerName} (\`${item.estimatedHours}\`)`,
        );
      }
    }
  }
  lines.push('');

  // 5. Stretch Goals (Only if Early)
  const stretchHeaderSuffix = isPanicActive ? ' [FROZEN — PANIC MODE]' : '';
  if (isChat) {
    lines.push(`*STRETCH GOALS (ONLY IF EARLY)${stretchHeaderSuffix}*`);
    if (stretchItems.length === 0) {
      lines.push('• None queued.');
    } else {
      for (const item of stretchItems) {
        const mark = isPanicActive ? '[FROZEN]' : item.done ? '[x]' : '[ ]';
        lines.push(`${mark} ${item.title} (${item.ownerName} · ${item.estimatedHours})`);
      }
    }
  } else {
    lines.push(`## Stretch Goals (Only if Early)${stretchHeaderSuffix}`);
    if (isPanicActive) {
      lines.push('> **[FROZEN — PANIC MODE]** Non-critical stretch work is locked until Panic Mode stands down.');
    }
    if (stretchItems.length === 0) {
      lines.push('- _No Stretch items queued._');
    } else {
      for (const item of stretchItems) {
        const statusPrefix = isPanicActive
          ? '[FROZEN — PANIC MODE] '
          : item.done
            ? '[x] '
            : '[ ] ';
        const gateNote = item.stretchGate ? ` — _${item.stretchGate}_` : '';
        lines.push(
          `- ${statusPrefix}**${item.title}** (${item.ownerName} · \`${item.estimatedHours}\`)${gateNote}`,
        );
      }
    }
  }
  lines.push('');

  // 6. Kill-List (Cut Immediately)
  if (isChat) {
    lines.push('*KILL-LIST (CUT IMMEDIATELY — DO NOT BUILD)*');
    if (killItems.length === 0) {
      lines.push('• No features cut.');
    } else {
      for (const item of killItems) {
        const reason =
          item.trapReason || 'Cut to protect demo readiness before freeze.';
        lines.push(`• *${item.title}* (${item.estimatedHours}) — Trap: ${reason}`);
      }
    }
  } else {
    lines.push('## Kill-List (Cut Immediately)');
    if (killItems.length === 0) {
      lines.push('- _No Kill-List items recorded._');
    } else {
      for (const item of killItems) {
        const reason =
          item.trapReason || 'Cut to protect demo readiness before freeze.';
        lines.push(
          `- ~~**${item.title}**~~ (\`${item.estimatedHours}\`) — **Why This Traps Teams:** ${reason}`,
        );
      }
    }
  }
  lines.push('');

  // 7. Time-Boxed Team Schedule
  if (isChat) {
    lines.push('*TIME-BOXED TEAM SCHEDULE*');
    for (const phase of mission.phases) {
      lines.push(`*Phase ${phase.order}: ${phase.name} (${phase.windowLabel})*`);
      if (phase.tasks.length === 0) {
        lines.push('  • No tasks assigned.');
      } else {
        for (const task of phase.tasks) {
          const mark = task.done ? '[x]' : '[ ]';
          const owner = teammateById.get(task.teammateId) ?? 'Unassigned';
          lines.push(`  ${mark} ${owner}: ${task.title} (${task.hoursLabel})`);
        }
      }
    }
  } else {
    lines.push('## Time-Boxed Team Schedule');
    for (const phase of mission.phases) {
      lines.push('');
      lines.push(`### Phase ${phase.order}: ${phase.name} (\`${phase.windowLabel}\`)`);
      lines.push(`_${phase.objective}_`);
      if (phase.tasks.length === 0) {
        lines.push('- _No tasks assigned in this phase._');
      } else {
        for (const task of phase.tasks) {
          const box = task.done ? '[x]' : '[ ]';
          const owner = teammateById.get(task.teammateId) ?? 'Unassigned';
          const deliverable = task.deliverable ? ` — ${task.deliverable}` : '';
          lines.push(
            `- ${box} **${owner}:** ${task.title} (\`${task.hoursLabel}\`)${deliverable}`,
          );
        }
      }
    }
  }

  return `${lines.join('\n').trim()}\n`;
}

export function compileSprintBriefPlainText(input: SprintBriefInput): string {
  const { mission, readiness, remainingSeconds, panicState } = input;
  const modeLabel = mission.isCustom ? 'Custom AI Mission' : 'Preloaded Demo';
  const remainingClock = formatSecondsHMS(remainingSeconds);
  const isPanicActive = panicState.isActive && panicState.pivotPlan !== null;
  const pivotPlan = isPanicActive ? panicState.pivotPlan : null;

  const lockedItems = mission.scopeItems.filter((item) => item.bucket === 'locked');
  const stretchItems = mission.scopeItems.filter((item) => item.bucket === 'stretch');
  const killItems = mission.scopeItems.filter((item) => item.bucket === 'kill');
  const teammateById = getTeammateNameMap(mission);

  const lines: string[] = [];

  lines.push(`ZEROHOUR SPRINT BRIEF: ${mission.title}`);
  lines.push('================================================================');
  lines.push(`Mode:           ${modeLabel}`);
  lines.push(`Time Remaining: ${remainingClock}`);
  lines.push(
    `Ship-Readiness: ${readiness.percentage}% (${readiness.doneCount}/${readiness.totalCount} Locked MVP done - ${readiness.label})`,
  );
  lines.push(`Sprint Format:  ${mission.eventFormat}`);
  lines.push('');

  if (isPanicActive && pivotPlan) {
    const crisisText = panicState.selectedCrisis || pivotPlan.crisisSummary;
    const progress = computeFallbackProgress(pivotPlan);

    lines.push('!!! ZEROHOUR PANIC MODE ACTIVE !!!');
    lines.push('----------------------------------------------------------------');
    lines.push(`Active Emergency:   ${crisisText}`);
    lines.push(`Survival Directive: ${pivotPlan.headline}`);
    lines.push('');
    lines.push('KEEP LIVE (Must Work for Judges):');
    for (const item of pivotPlan.keepLive) {
      lines.push(`  - ${item.feature}: ${item.reason}`);
    }
    lines.push('');
    lines.push('FAKE / MOCK CLEANLY RIGHT NOW:');
    for (const item of pivotPlan.mockCleanly) {
      lines.push(`  - ${item.feature}: ${item.reason}`);
    }
    lines.push('');
    lines.push(
      `FALLBACK DEMO CHECKLIST (${progress.doneCount}/${progress.totalCount} DONE):`,
    );
    for (const step of pivotPlan.fallbackSteps) {
      const box = step.done ? '[x]' : '[ ]';
      const owner = step.ownerHint ? ` (${step.ownerHint})` : '';
      lines.push(`  ${box} ${step.title}${owner} - ${step.detail}`);
    }
    lines.push('');
    lines.push('JUDGE-PROOF Q&A TALKING POINTS:');
    for (const qa of pivotPlan.judgeQA) {
      lines.push(`  Q: ${qa.question}`);
      lines.push(`  A: ${qa.answer}`);
    }
    lines.push('================================================================');
    lines.push('');
  }

  lines.push('TEAM ROSTER & SKILL MIX');
  lines.push('----------------------------------------------------------------');
  for (const member of mission.roster) {
    lines.push(`  - ${member.name} (${member.roleFocus}): ${member.skills.join(', ')}`);
  }
  lines.push('');

  lines.push(
    `LOCKED MVP (MUST-SHIP - ${readiness.doneCount}/${readiness.totalCount} DONE)`,
  );
  lines.push('----------------------------------------------------------------');
  if (lockedItems.length === 0) {
    lines.push('  No Locked MVP items listed.');
  } else {
    for (const item of lockedItems) {
      const box = item.done ? '[x]' : '[ ]';
      lines.push(
        `  ${box} ${item.title} | Owner: ${item.ownerName} (${item.estimatedHours})`,
      );
    }
  }
  lines.push('');

  lines.push(
    `STRETCH GOALS (ONLY IF EARLY)${isPanicActive ? ' [FROZEN - PANIC MODE]' : ''}`,
  );
  lines.push('----------------------------------------------------------------');
  if (isPanicActive) {
    lines.push('  [FROZEN - PANIC MODE] Locked until Panic Mode stands down.');
  }
  if (stretchItems.length === 0) {
    lines.push('  No Stretch items queued.');
  } else {
    for (const item of stretchItems) {
      const status = isPanicActive ? '[FROZEN]' : item.done ? '[x]' : '[ ]';
      lines.push(
        `  ${status} ${item.title} | Owner: ${item.ownerName} (${item.estimatedHours})`,
      );
    }
  }
  lines.push('');

  lines.push('KILL-LIST (CUT IMMEDIATELY)');
  lines.push('----------------------------------------------------------------');
  if (killItems.length === 0) {
    lines.push('  No Kill-List items recorded.');
  } else {
    for (const item of killItems) {
      const reason =
        item.trapReason || 'Cut to protect demo readiness before freeze.';
      lines.push(`  - [CUT] ${item.title} (${item.estimatedHours})`);
      lines.push(`    Why This Traps Teams: ${reason}`);
    }
  }
  lines.push('');

  lines.push('TIME-BOXED TEAM SCHEDULE');
  lines.push('----------------------------------------------------------------');
  for (const phase of mission.phases) {
    lines.push(`Phase ${phase.order}: ${phase.name} (${phase.windowLabel})`);
    lines.push(`  Objective: ${phase.objective}`);
    if (phase.tasks.length === 0) {
      lines.push('  No tasks assigned.');
    } else {
      for (const task of phase.tasks) {
        const box = task.done ? '[x]' : '[ ]';
        const owner = teammateById.get(task.teammateId) ?? 'Unassigned';
        lines.push(`  ${box} ${owner}: ${task.title} (${task.hoursLabel})`);
      }
    }
    lines.push('');
  }

  return `${lines.join('\n').trim()}\n`;
}

export function triggerTextFileDownload(
  filename: string,
  content: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
