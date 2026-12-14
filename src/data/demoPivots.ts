import type { DemoMission, SurvivalPivotPlan } from '../types/mission';

export const QUICK_CRISIS_PRESETS = [
  'Code Broke (Under 3h Left)',
  'API / Integration Failed',
  'Teammate Unavailable',
] as const;

const PRELOADED_DEMO_PIVOTS: Record<
  string,
  Omit<SurvivalPivotPlan, 'id' | 'crisisSummary' | 'generatedAt'>
> = {
  'health-companion-24h': {
    source: 'preset',
    headline: 'Lock 1-Path Check-In Demo & Seed Triage Outputs',
    keepLive: [
      {
        feature: '3-Step Daily Wellness Check-In Form',
        reason:
          'Already built and clickable—judges need to watch a real student tap symptoms in 15 seconds.',
      },
      {
        feature: '5 Curated Student Health Scenarios',
        reason:
          'Deterministic test cases prove red-flag urgency detection without praying a live prompt behaves on stage.',
      },
      {
        feature: 'Mobile-Readable Campus Nurse Handoff Card',
        reason:
          'This is the visual payoff slide. Keep the high-contrast summary card crisp on both phone and laptop.',
      },
    ],
    mockCleanly: [
      {
        feature: 'Live LLM Triage Endpoint',
        reason:
          'If API calls time out or return flaky JSON, switch immediately to deterministic response lookup for the 5 scenarios.',
      },
      {
        feature: 'Campus Health Center Live Wait-Time Feed',
        reason:
          'Hardcode realistic clinic hours and static walk-in guidance—no judge expects live university EHR plumbing in 24h.',
      },
      {
        feature: '7-Day Local Symptom Trend Sparkline',
        reason:
          'Frozen immediately. Show a static sample trend graphic on slide 4 if asked about longitudinal tracking.',
      },
    ],
    fallbackSteps: [
      {
        id: 'hc-step-1',
        title: 'Switch triage output to deterministic JSON fixtures for all 5 student scenarios',
        detail:
          'Guarantee zero spinners or timeout errors during the live walkthrough by wiring Arjun’s check-in submit straight to verified sample triage cards.',
        ownerHint: 'Arjun Patel',
        done: false,
      },
      {
        id: 'hc-step-2',
        title: 'Hard-lock the non-diagnostic disclaimer and campus nurse hotline strip',
        detail:
          'Judges immediately scrutinize student health apps for safety—make sure the disclaimer and red-flag escalation banner render cleanly on every case.',
        ownerHint: 'Maya Lin',
        done: false,
      },
      {
        id: 'hc-step-3',
        title: 'Record a clean 60-second screen walkthrough right now',
        detail:
          'Capture one full happy-path run (high-fever red-flag case -> nurse handoff card) so Devon can play the video seamlessly if Wi-Fi drops.',
        ownerHint: 'Devon Brooks',
        done: false,
      },
      {
        id: 'hc-step-4',
        title: 'Freeze code commits and rehearse the 3-minute story twice',
        detail:
          'Stop refactoring CSS or chasing Stretch items. Walk through Problem -> Live Check-In -> Safety Guardrails -> Next Steps on a timer.',
        ownerHint: 'Whole Crew',
        done: false,
      },
    ],
    judgeQA: [
      {
        id: 'hc-qa-1',
        question: 'Are these triage recommendations generated live or hardcoded?',
        answer:
          'The check-in interface and structured handoff workflow are live, and for demo reliability we pinned our 5 validated campus scenarios to deterministic JSON templates so safety guardrails and non-diagnostic disclaimers behave predictably on stage.',
      },
      {
        id: 'hc-qa-2',
        question: 'How do you handle clinical safety and false reassurance?',
        answer:
          'PulseCheck intentionally avoids medical diagnosis. Red-flag symptom combinations trigger deterministic rule-based escalation straight to campus health or emergency care rather than relying purely on generative text.',
      },
      {
        id: 'hc-qa-3',
        question: 'Why isn’t there student login or medical history storage?',
        answer:
          'We cut authentication and persistent health records deliberately for this 24-hour sprint to avoid storing sensitive student health data prematurely and to prove zero-friction check-in adoption first.',
      },
    ],
  },

  'disaster-tracker-36h': {
    source: 'preset',
    headline: 'Freeze Live Feeds & Ship Verified Offline-Cached Shelter Map',
    keepLive: [
      {
        feature: 'Interactive Shelter Capacity & Supply Pinboard',
        reason:
          'The core visual proof of BeaconGrid—judges must see shelter statuses flip from Open to Full in real time locally.',
      },
      {
        feature: 'Quick-Filter by Need (Power, Water, Wheelchair Access)',
        reason:
          'Fast client-side filtering works offline with zero server risk and highlights practical disaster UX.',
      },
      {
        feature: 'Coordinator Status Update Drawer',
        reason:
          'Letting a judge click one button to report a shelter reaching capacity proves the two-sided workflow cleanly.',
      },
    ],
    mockCleanly: [
      {
        feature: 'External Weather / NOAA / FEMA Live API Ingestion',
        reason:
          'Rate limits and CORS errors break on demo day. Load a curated local GeoJSON flood dataset stamped with realistic timestamps.',
      },
      {
        feature: 'Real-Time Multi-Device WebSocket Sync',
        reason:
          'Simulate incoming field reports with a clean "Simulate Field Update" trigger instead of debugging WebSocket reconnects under 2 hours left.',
      },
      {
        feature: 'SMS Gateway & Volunteer Dispatch Alerts',
        reason:
          'Replace live Twilio calls with an in-app alert preview toast showing the exact payload that would be dispatched.',
      },
    ],
    fallbackSteps: [
      {
        id: 'dt-step-1',
        title: 'Pin 12 realistic neighborhood flood shelters into a local JSON bundle',
        detail:
          'Eliminate external map API failures by loading pre-verified shelter coordinates, capacities, and supply tags straight from local state.',
        ownerHint: 'Backend / Data Lead',
        done: false,
      },
      {
        id: 'dt-step-2',
        title: 'Add one deterministic "Simulate Incoming Report" button for stage demo',
        detail:
          'Give presenters a guaranteed 1-click way to show live capacity changes and red-alert triage without touching an external backend.',
        ownerHint: 'Frontend Lead',
        done: false,
      },
      {
        id: 'dt-step-3',
        title: 'Record a 60-second fallback walkthrough covering map filter + shelter update',
        detail:
          'Export a crisp MP4 reel before final polish so venue Wi-Fi or map tile lag cannot derail the 3-minute pitch.',
        ownerHint: 'Presentation Lead',
        done: false,
      },
      {
        id: 'dt-step-4',
        title: 'Lock the main branch and align on the 3-slide architecture diagram',
        detail:
          'Prepare one clean diagram showing how verified shelter updates sync over SMS/low-bandwidth endpoints in production.',
        ownerHint: 'Whole Crew',
        done: false,
      },
    ],
    judgeQA: [
      {
        id: 'dt-qa-1',
        question: 'Why are the shelter reports coming from a local dataset instead of a live backend?',
        answer:
          'During disaster events—and hackathon venues—network reliability is the first thing to fail. We designed BeaconGrid offline-first with local caching so coordinators can update and filter shelters immediately, with server sync as the next deployment layer.',
      },
      {
        id: 'dt-qa-2',
        question: 'How would you prevent fake or duplicate crowd reports during an actual flood?',
        answer:
          'Our production architecture separates unverified resident pins from verified shelter-coordinator updates using role-scoped tokens and rate-limited confirmation windows.',
      },
      {
        id: 'dt-qa-3',
        question: 'What did you intentionally cut to ship cleanly inside 36 hours?',
        answer:
          'We cut live SMS gateway provisioning and full OAuth onboarding so we could deliver a fast, low-bandwidth triage board that works reliably on mobile browsers right now.',
      },
    ],
  },

  'study-sprint-12h': {
    source: 'preset',
    headline: 'Cut Real-Time Sync & Demo 1-Tap Study Table Matching',
    keepLive: [
      {
        feature: 'Course & Exam-Topic Filter Strip',
        reason:
          'Instant zero-latency filtering across CS, Calc, and Bio tables is the fastest way to prove immediate student value.',
      },
      {
        feature: '1-Click "Join Study Table" Seat Counter',
        reason:
          'Updating open seats live in browser state makes the prototype feel alive with zero backend fragility.',
      },
      {
        feature: 'Quick "Start a Table" 3-Field Form',
        reason:
          'Shows both sides of the marketplace (joining and hosting) in under 20 seconds during judging.',
      },
    ],
    mockCleanly: [
      {
        feature: 'University SSO & .edu Email Verification',
        reason:
          'Zero chance of shipping SSO in a 12-hour sprint. Use a simple display-name picker for the live walkthrough.',
      },
      {
        feature: 'Live Group Chat Inside Each Study Table',
        reason:
          'Cut completely—display a crisp current topic prompt and library floor location instead of building chat sockets.',
      },
      {
        feature: 'Interactive Campus Library Floorplan Map',
        reason:
          'Replace map rendering with clean text badges ("Science Lib · 3F Quiet Zone") that take 0 hours to maintain.',
      },
    ],
    fallbackSteps: [
      {
        id: 'ss-step-1',
        title: 'Seed 6 realistic exam-week study tables with varied seat counts',
        detail:
          'Preload real-sounding course codes, room locations, and sprint timers so the landing screen looks active on first paint.',
        ownerHint: 'Pitch & Research Lead',
        done: false,
      },
      {
        id: 'ss-step-2',
        title: 'Verify Create Table -> Join Table -> Filter by Course flow with zero console errors',
        detail:
          'Test the exact 3 clicks you will perform on stage twice in a clean incognito window.',
        ownerHint: 'Frontend / No-Code Lead',
        done: false,
      },
      {
        id: 'ss-step-3',
        title: 'Capture a 45-second backup demo screen recording',
        detail:
          'Keep the recording open in a second tab so if anything freezes you switch smoothly without losing composure.',
        ownerHint: 'Whole Crew',
        done: false,
      },
      {
        id: 'ss-step-4',
        title: 'Lock pitch timing to 2 minutes 30 seconds leaving room for judge Q&A',
        detail:
          'Lead with the real exam-week library problem, click through joining a table live, and state clearly how campus rollout works.',
        ownerHint: 'Pitch & Research Lead',
        done: false,
      },
    ],
    judgeQA: [
      {
        id: 'ss-qa-1',
        question: 'Does this sync across different students’ phones right now?',
        answer:
          'For this 12-hour sprint we focused on proving the zero-friction matching flow and seat-availability UX in local browser state. Dropping in a lightweight real-time store like Firestore or Supabase is a clean swap because the table schema is already isolated.',
      },
      {
        id: 'ss-qa-2',
        question: 'How do you keep study tables accurate when students leave the library?',
        answer:
          'Every table is time-boxed to a 60- or 90-minute sprint block and auto-expires unless the host taps a 1-click extend prompt, preventing stale ghost tables.',
      },
      {
        id: 'ss-qa-3',
        question: 'Why not just use a campus Discord server or group chat?',
        answer:
          'Group chats bury active study sessions under hundreds of messages. StudyPulse gives students a structured, scannable board of who is studying what exact chapter right now and how many seats are open.',
      },
    ],
  },
};

export function getInstantDemoPivotPlan(
  mission: DemoMission,
  crisisSummary: string,
  nowIso: string = new Date().toISOString(),
): SurvivalPivotPlan {
  const cleanCrisis =
    crisisSummary.trim() || QUICK_CRISIS_PRESETS[0];

  const preset = PRELOADED_DEMO_PIVOTS[mission.id];
  if (preset) {
    return {
      id: `pivot-preset-${mission.id}-${Date.now().toString(36)}`,
      source: 'preset',
      crisisSummary: cleanCrisis,
      headline: preset.headline,
      generatedAt: nowIso,
      keepLive: preset.keepLive.map((item) => ({ ...item })),
      mockCleanly: preset.mockCleanly.map((item) => ({ ...item })),
      fallbackSteps: preset.fallbackSteps.map((step) => ({ ...step, done: false })),
      judgeQA: preset.judgeQA.map((qa) => ({ ...qa })),
    };
  }

  // Tailored zero-API instant fallback for custom AI missions
  const doneMvp = mission.scopeItems.filter((i) => i.bucket === 'locked' && i.done);
  const openMvp = mission.scopeItems.filter((i) => i.bucket === 'locked' && !i.done);
  const firstMember = mission.roster[0]?.name ?? 'Lead Builder';
  const pitchMember =
    mission.roster[mission.roster.length - 1]?.name ?? firstMember;

  return {
    id: `pivot-preset-${mission.id}-${Date.now().toString(36)}`,
    source: 'preset',
    crisisSummary: cleanCrisis,
    headline: `Freeze Scope & Protect 1 Clickable Happy Path for ${mission.shortLabel}`,
    generatedAt: nowIso,
    keepLive: [
      ...(doneMvp.slice(0, 2).map((item) => ({
        feature: item.title,
        reason: 'Already completed—keep this front and center during the live judge walkthrough.',
      }))),
      {
        feature: openMvp[0]?.title ?? 'Primary Single-Screen Demo Flow',
        reason:
          'Pick the single most visible interaction judges expect and strip away every secondary branch.',
      },
    ],
    mockCleanly: [
      {
        feature: openMvp[1]?.title ?? 'Live External API / Database Calls',
        reason:
          'Replace flaky external requests with crisp seeded JSON payloads so the demo runs fast and deterministically on stage.',
      },
      {
        feature: 'All Stretch Goals & Account Onboarding',
        reason:
          'Stretch is now frozen. Zero logins, zero settings screens—open straight onto the core working view.',
      },
      {
        feature: 'Edge-Case Error States & Extra Views',
        reason:
          'Focus strictly on 2 curated happy-path inputs that prove your concept clearly in 90 seconds.',
      },
    ],
    fallbackSteps: [
      {
        id: `${mission.id}-fb-1`,
        title: 'Lock one deterministic happy-path flow with seeded sample data',
        detail:
          'Replace any failing backend or API dependency with realistic local sample data so every button produces an immediate result.',
        ownerHint: firstMember,
        done: false,
      },
      {
        id: `${mission.id}-fb-2`,
        title: 'Record a 60-second clean backup screen walkthrough right now',
        detail:
          'Capture the working flow end-to-end as a fallback reel in case venue Wi-Fi or live code stalls during judging.',
        ownerHint: pitchMember,
        done: false,
      },
      {
        id: `${mission.id}-fb-3`,
        title: 'Assign one teammate strictly to slides, timing, and Q&A prep',
        detail:
          'Do not have the whole team debugging one error—split build stabilization and pitch readiness immediately.',
        ownerHint: pitchMember,
        done: false,
      },
      {
        id: `${mission.id}-fb-4`,
        title: 'Hard-freeze code 30 minutes before submission and rehearse twice',
        detail:
          'No last-minute refactors. Verify the exact demo sequence from a fresh browser tab.',
        ownerHint: 'Whole Crew',
        done: false,
      },
    ],
    judgeQA: [
      {
        id: `${mission.id}-qa-1`,
        question: 'Which parts of this demo are running live versus mocked?',
        answer:
          'The core user workflow and state transitions are running live right here. To keep the demo deterministic inside our sprint window, we pinned external data feeds to realistic curated payloads while keeping the data contract cleanly separated.',
      },
      {
        id: `${mission.id}-qa-2`,
        question: 'How would you scale this cleanly after the hackathon?',
        answer:
          'Because our UI state and data contracts are already isolated, plugging in a persistent backend and authentication layer is a clean swap without rewriting the core user experience.',
      },
      {
        id: `${mission.id}-qa-3`,
        question: 'What was the toughest trade-off you had to make under time pressure?',
        answer:
          'We explicitly froze secondary Stretch features and cut integration traps early so we could ship one complete, judge-testable core flow rather than three half-finished screens.',
      },
    ],
  };
}
