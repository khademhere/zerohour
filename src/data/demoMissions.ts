import type { DemoMission } from '../types/mission';

export const DEMO_MISSIONS: DemoMission[] = [
  {
    id: 'health-companion-24h',
    shortLabel: '24h AI Health Companion',
    title: 'PulseCheck — 24h AI Health Companion',
    tagline: '30-second student wellness triage & campus clinic handoff card',
    durationHours: 24,
    eventFormat: '24-Hour Beginner/Mixed Sprint',
    problemSummary:
      'College students often ignore early symptoms or spiral on search engines before visiting campus health. PulseCheck gives students a fast 3-step daily check-in, flags clear non-diagnostic urgency cues, and builds a clean summary card they can show a campus nurse.',
    demoGoal:
      'Show one complete end-to-end check-in from symptom input to urgency summary card, backed by 5 tested student scenarios and a 90-second backup video.',
    roster: [
      {
        id: 'arjun',
        name: 'Arjun Patel',
        initials: 'AP',
        roleFocus: 'Core Flow & Scripting',
        skills: ['Basic C/Python', 'Form State', 'JSON Templates'],
      },
      {
        id: 'maya',
        name: 'Maya Lin',
        initials: 'ML',
        roleFocus: 'UI Design & Copy',
        skills: ['UI / Canva', 'Clickable Prototypes', 'Clear UX Writing'],
      },
      {
        id: 'devon',
        name: 'Devon Brooks',
        initials: 'DB',
        roleFocus: 'Pitch, QA & Backup Demo',
        skills: ['Pitching', 'Video Editing', 'Scenario Scripting'],
      },
    ],
    scopeItems: [
      {
        id: 'hc-mvp-1',
        bucket: 'locked',
        title: '3-Step Daily Wellness Check-In Form',
        description:
          'Single-page guided check-in capturing energy level, top 2 symptoms, and duration without account login.',
        ownerName: 'Maya & Arjun',
        estimatedHours: '2.5h',
        done: true,
      },
      {
        id: 'hc-mvp-2',
        bucket: 'locked',
        title: '5 Curated Student Health Test Scenarios',
        description:
          'Realistic sample cases (migraine, mild cold, burnout fatigue, dehydration, high fever red-flag) to prove output reliability on stage.',
        ownerName: 'Devon',
        estimatedHours: '1.5h',
        done: true,
      },
      {
        id: 'hc-mvp-3',
        bucket: 'locked',
        title: 'Structured Triage Summary & Red-Flag Card',
        description:
          'Generates clear next-step guidance, self-care checklist, and a campus clinic handoff summary with non-diagnostic disclaimer.',
        ownerName: 'Arjun',
        estimatedHours: '4.5h',
        done: false,
      },
      {
        id: 'hc-mvp-4',
        bucket: 'locked',
        title: 'Mobile-Readable Results & Campus Resource Strip',
        description:
          'Polished high-contrast summary screen showing campus nurse hours, urgency tier, and clean typography for judge devices.',
        ownerName: 'Maya',
        estimatedHours: '3.0h',
        done: false,
      },
      {
        id: 'hc-mvp-5',
        bucket: 'locked',
        title: '90-Second Backup Walkthrough & 5-Slide Pitch Deck',
        description:
          'Screen-recorded fallback reel plus tight judge story covering problem, live check-in flow, safety guardrails, and next steps.',
        ownerName: 'Devon',
        estimatedHours: '3.0h',
        done: false,
      },
      {
        id: 'hc-stretch-1',
        bucket: 'stretch',
        title: '7-Day Local Symptom Trend Sparkline',
        description:
          'Simple visual history bar showing energy dips across exam week using browser local storage.',
        ownerName: 'Arjun',
        estimatedHours: '2.5h',
        stretchGate: 'Only start if Locked MVP finishes 4+ hours before freeze.',
      },
      {
        id: 'hc-stretch-2',
        bucket: 'stretch',
        title: 'Printable Nurse Handoff View',
        description:
          'Clean print-friendly layout so a student can save or show their symptom timeline at check-in.',
        ownerName: 'Maya',
        estimatedHours: '1.5h',
        stretchGate: 'Only start after main summary card passes mobile QA.',
      },
      {
        id: 'hc-stretch-3',
        bucket: 'stretch',
        title: 'One-Click Quick-Fill Sample Buttons',
        description:
          'Preset scenario buttons at the top of the form so judges can test 3 cases in 15 seconds.',
        ownerName: 'Devon & Arjun',
        estimatedHours: '1.0h',
        stretchGate: 'Nice polish once core check-in flow is wired end-to-end.',
      },
      {
        id: 'hc-kill-1',
        bucket: 'kill',
        title: 'Custom User Auth & Medical History Database',
        description:
          'Full account signup, password reset, encrypted patient records, and persistent backend database tables.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 7h',
        trapReason:
          'Burns 6+ hours on login bugs and database migrations judges never care about in a 3-minute demo.',
      },
      {
        id: 'hc-kill-2',
        bucket: 'kill',
        title: 'Real-Time Doctor Booking Integration',
        description:
          'Live clinic appointment slots, EHR calendar sync, and automated confirmation emails.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 10h',
        trapReason:
          'Unbuildable in 24h without live clinic APIs—will stall the entire team and leave nothing clickable.',
      },
      {
        id: 'hc-kill-3',
        bucket: 'kill',
        title: 'Wearable Smartwatch Bluetooth Syncing',
        description:
          'Live heart-rate and sleep stream pulled directly from student smartwatches during the pitch.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 6h',
        trapReason:
          'Bluetooth pairing drops on stage 9 times out of 10. A clean 3-day sample payload proves the same idea.',
      },
    ],
    phases: [
      {
        id: 'hc-p1',
        order: 1,
        name: 'Align & Lock Scope',
        windowLabel: 'H00–H03',
        objective:
          'Lock the 3-step check-in flow, agree on exact JSON output fields, and eliminate auth/booking traps early.',
        tasks: [
          {
            id: 'hc-p1-t1',
            teammateId: 'arjun',
            title: 'Scaffold check-in state & output schema',
            deliverable: 'Working input form + sample JSON response contract',
            hoursLabel: 'H00–H03',
            done: true,
          },
          {
            id: 'hc-p1-t2',
            teammateId: 'maya',
            title: 'Sketch 3 clickable UI screens in Canva',
            deliverable: 'Check-in, Triage Card, and Nurse Handoff layout specs',
            hoursLabel: 'H00–H03',
            done: true,
          },
          {
            id: 'hc-p1-t3',
            teammateId: 'devon',
            title: 'Author 5 realistic student health scenarios',
            deliverable: 'Scenario sheet with expected urgency tiers & disclaimer copy',
            hoursLabel: 'H00–H03',
            done: true,
          },
        ],
      },
      {
        id: 'hc-p2',
        order: 2,
        name: 'Core Build',
        windowLabel: 'H03–H14',
        objective:
          'Parallel execution: coder builds triage logic while non-coders produce visual polish, copy, and pitch assets.',
        tasks: [
          {
            id: 'hc-p2-t1',
            teammateId: 'arjun',
            title: 'Build symptom triage logic & summary card renderer',
            deliverable: 'End-to-end check-in returning urgency tier + action steps',
            hoursLabel: 'H03–H14',
            done: false,
          },
          {
            id: 'hc-p2-t2',
            teammateId: 'maya',
            title: 'Build clickable visual screens, iconography & UI copy',
            deliverable: 'Final color tokens, medical disclaimer banner & mobile spacing',
            hoursLabel: 'H03–H14',
            done: true,
          },
          {
            id: 'hc-p2-t3',
            teammateId: 'devon',
            title: 'Structure 5-slide judge deck & demo narration script',
            deliverable: 'Draft slide deck + timed 2-minute live walkthrough script',
            hoursLabel: 'H03–H14',
            done: false,
          },
        ],
      },
      {
        id: 'hc-p3',
        order: 3,
        name: 'Integration & Polish',
        windowLabel: 'H14–H20',
        objective:
          'Merge final UI copy into the live flow, run all 5 student scenarios, and record a zero-failure backup video.',
        tasks: [
          {
            id: 'hc-p3-t1',
            teammateId: 'arjun',
            title: 'Wire Maya’s final layout & test all 5 scenarios',
            deliverable: 'Zero console errors across low, medium, and red-flag inputs',
            hoursLabel: 'H14–H20',
            done: false,
          },
          {
            id: 'hc-p3-t2',
            teammateId: 'maya',
            title: 'Mobile screen QA & pitch deck visual polish',
            deliverable: 'Clean screenshots embedded into judge slides',
            hoursLabel: 'H14–H20',
            done: false,
          },
          {
            id: 'hc-p3-t3',
            teammateId: 'devon',
            title: 'Record & trim 90-second backup demo walkthrough',
            deliverable: 'Exported MP4 backup video ready if conference Wi-Fi dies',
            hoursLabel: 'H14–H20',
            done: false,
          },
        ],
      },
      {
        id: 'hc-p4',
        order: 4,
        name: 'Demo & Pitch Freeze',
        windowLabel: 'H20–H24',
        objective:
          'Hard feature freeze at Hour 20. Rehearse transitions, verify Devpost writeup, and protect team energy.',
        tasks: [
          {
            id: 'hc-p4-t1',
            teammateId: 'arjun',
            title: 'Freeze branch & verify clean deployment URL',
            deliverable: 'Stable live link tested in incognito window',
            hoursLabel: 'H20–H24',
          },
          {
            id: 'hc-p4-t2',
            teammateId: 'maya',
            title: 'Prepare judge Q&A handout & Devpost gallery images',
            deliverable: 'Submitted project page 60 minutes before hard deadline',
            hoursLabel: 'H20–H24',
          },
          {
            id: 'hc-p4-t3',
            teammateId: 'devon',
            title: 'Lead 3 timed full-team pitch rehearsals',
            deliverable: 'Tight 2m45s pitch hitting problem, demo, and safety scope',
            hoursLabel: 'H20–H24',
          },
        ],
      },
    ],
  },
  {
    id: 'disaster-tracker-36h',
    shortLabel: '36h Disaster Response Tracker',
    title: 'BeaconGrid — 36h Disaster Response Tracker',
    tagline: 'Hyper-local flood shelter capacity & critical supply pinboard',
    durationHours: 36,
    eventFormat: '36-Hour Mixed-Discipline Hackathon',
    problemSummary:
      'During sudden regional flooding, emergency shelter capacity and supply shortages scatter across chaotic social posts. BeaconGrid unifies open shelters, urgent supply needs, and timestamped community check-ins on one scannable web command board.',
    demoGoal:
      'Demonstrate live filtering across 18 realistic flood shelters, submitting a new urgent water-shortage report, and seeing capacity badges update immediately.',
    roster: [
      {
        id: 'sofia',
        name: 'Sofia Reyes',
        initials: 'SR',
        roleFocus: 'Frontend & Filter Board',
        skills: ['Frontend', 'React / Tailwind', 'Responsive UI'],
      },
      {
        id: 'kenji',
        name: 'Kenji Sato',
        initials: 'KS',
        roleFocus: 'Backend & Feed API',
        skills: ['Backend / APIs', 'Node / REST', 'Data Validation'],
      },
      {
        id: 'priya',
        name: 'Priya Nair',
        initials: 'PN',
        roleFocus: 'Research & Seed Datasets',
        skills: ['Research & Data', 'Civic Datasets', 'Scenario Modeling'],
      },
      {
        id: 'marcus',
        name: 'Marcus Webb',
        initials: 'MW',
        roleFocus: 'Design & Judge Story',
        skills: ['Presentation & Design', 'Information Architecture', 'Storyboarding'],
      },
    ],
    scopeItems: [
      {
        id: 'dr-mvp-1',
        bucket: 'locked',
        title: 'Seeded 18-Shelter Municipal Flood Dataset',
        description:
          'Curated neighborhood shelter records with bed counts, generator status, accessibility flags, and urgent supply needs.',
        ownerName: 'Priya',
        estimatedHours: '2.5h',
        done: true,
      },
      {
        id: 'dr-mvp-2',
        bucket: 'locked',
        title: 'Interactive Shelter Pinboard & Status Filters',
        description:
          'Fast web board filtering shelters by Open, Near Capacity, and Urgent Supply Needs without map SDK lock-in.',
        ownerName: 'Sofia',
        estimatedHours: '4.5h',
        done: true,
      },
      {
        id: 'dr-mvp-3',
        bucket: 'locked',
        title: 'Timestamped Field Report Submission Flow',
        description:
          'Lightweight form allowing volunteers to submit a new shelter update or supply shortage that appears immediately in the feed.',
        ownerName: 'Kenji',
        estimatedHours: '3.5h',
        done: true,
      },
      {
        id: 'dr-mvp-4',
        bucket: 'locked',
        title: 'Live Capacity Bar & Critical Needs Detail Drawer',
        description:
          'Clicking any shelter displays real-time bed fill ratio, verified update log, and one-tap directions summary.',
        ownerName: 'Sofia & Kenji',
        estimatedHours: '4.0h',
        done: false,
      },
      {
        id: 'dr-mvp-5',
        bucket: 'locked',
        title: 'Neighborhood Flood Scenario Pitch & Live Script',
        description:
          'Cohesive 3-minute story following a single storm night from shelter surge to volunteer supply restock.',
        ownerName: 'Marcus & Priya',
        estimatedHours: '3.0h',
        done: false,
      },
      {
        id: 'dr-stretch-1',
        bucket: 'stretch',
        title: 'Low-Bandwidth Printable Shelter Roster',
        description:
          'Stripped-down text view designed for slow emergency cell networks.',
        ownerName: 'Sofia',
        estimatedHours: '2.5h',
        stretchGate: 'Only build if integration passes 6 hours ahead of freeze.',
      },
      {
        id: 'dr-stretch-2',
        bucket: 'stretch',
        title: 'Volunteer Supply Claim Counter',
        description:
          'Lets a driver mark "Bringing 20 cases of water" so teams avoid duplicate runs.',
        ownerName: 'Kenji',
        estimatedHours: '3.0h',
        stretchGate: 'Only after core report submission is rock-solid.',
      },
      {
        id: 'dr-stretch-3',
        bucket: 'stretch',
        title: 'English / Spanish Shelter Label Toggle',
        description:
          'Instant toggle for key shelter status labels and critical supply names.',
        ownerName: 'Priya & Marcus',
        estimatedHours: '2.0h',
        stretchGate: 'Quick win if dataset verification wraps early.',
      },
      {
        id: 'dr-kill-1',
        bucket: 'kill',
        title: 'Live Satellite Imagery ML Flood-Detection Model',
        description:
          'Training a computer-vision pipeline on Sentinel-2 satellite tiles to auto-draw flood polygons.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 16h',
        trapReason:
          'Huge data trap—cleaning GIS rasters eats half the weekend, while curated map pins tell the exact same story in 10 minutes.',
      },
      {
        id: 'dr-kill-2',
        bucket: 'kill',
        title: 'Native Mobile Apps for iOS and Android',
        description:
          'Separate Swift/Kotlin or dual-platform mobile builds with push notification certificates.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 12h',
        trapReason:
          'Splitting platforms guarantees two half-broken demos and hours burned fighting emulators. Responsive web works on every judge phone.',
      },
      {
        id: 'dr-kill-3',
        bucket: 'kill',
        title: 'Carrier SMS Gateway & Shortcode Approval',
        description:
          'Two-way telecom SMS intake for offline residents via commercial messaging APIs.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 8h',
        trapReason:
          'Carrier verification takes days—simulate an incoming SMS report with a clean demo trigger instead.',
      },
    ],
    phases: [
      {
        id: 'dr-p1',
        order: 1,
        name: 'Align & Lock Scope',
        windowLabel: 'H00–H04',
        objective:
          'Define the shelter JSON schema, cut satellite ML and native mobile traps, and lock the single-city storm narrative.',
        tasks: [
          {
            id: 'dr-p1-t1',
            teammateId: 'sofia',
            title: 'Initialize responsive board layout & filter shell',
            deliverable: 'Navigation frame + responsive pinboard grid skeleton',
            hoursLabel: 'H00–H04',
            done: true,
          },
          {
            id: 'dr-p1-t2',
            teammateId: 'kenji',
            title: 'Define shelter & report API endpoints + schema',
            deliverable: 'Shared TypeScript contract + mockable REST routes',
            hoursLabel: 'H00–H04',
            done: true,
          },
          {
            id: 'dr-p1-t3',
            teammateId: 'priya',
            title: 'Compile 18 realistic flood shelter records',
            deliverable: 'Verified seed JSON with capacities and urgent needs',
            hoursLabel: 'H00–H04',
            done: true,
          },
          {
            id: 'dr-p1-t4',
            teammateId: 'marcus',
            title: 'Design status badge system & judge storyboard',
            deliverable: 'Visual spec for Open / Full / Critical Supply states',
            hoursLabel: 'H00–H04',
            done: true,
          },
        ],
      },
      {
        id: 'dr-p2',
        order: 2,
        name: 'Core Build',
        windowLabel: 'H04–H20',
        objective:
          'Build the interactive pinboard, submission pipeline, and crisis narrative in parallel.',
        tasks: [
          {
            id: 'dr-p2-t1',
            teammateId: 'sofia',
            title: 'Implement pinboard cards, urgency filters & detail drawer',
            deliverable: 'Interactive filtering across all 18 shelters',
            hoursLabel: 'H04–H20',
            done: true,
          },
          {
            id: 'dr-p2-t2',
            teammateId: 'kenji',
            title: 'Build report submission handler & timestamped status feed',
            deliverable: 'Live update pipeline with validation and instant refresh',
            hoursLabel: 'H04–H20',
            done: true,
          },
          {
            id: 'dr-p2-t3',
            teammateId: 'priya',
            title: 'Prepare storm timeline events & impact metrics',
            deliverable: 'Cited municipal flood response stats for slides',
            hoursLabel: 'H04–H20',
            done: false,
          },
          {
            id: 'dr-p2-t4',
            teammateId: 'marcus',
            title: 'Build presentation deck & shelter map graphic',
            deliverable: 'Clean architectural visual + 6-slide narrative deck',
            hoursLabel: 'H04–H20',
            done: false,
          },
        ],
      },
      {
        id: 'dr-p3',
        order: 3,
        name: 'Integration & Polish',
        windowLabel: 'H20–H30',
        objective:
          'Connect live report submission to shelter capacity cards and stress-test on mobile widths.',
        tasks: [
          {
            id: 'dr-p3-t1',
            teammateId: 'sofia',
            title: 'Connect detail drawer to live report feed & polish mobile UI',
            deliverable: 'Zero overflow at 390px and smooth filter transitions',
            hoursLabel: 'H20–H30',
          },
          {
            id: 'dr-p3-t2',
            teammateId: 'kenji',
            title: 'Verify error states, reset button & deterministic demo seed',
            deliverable: 'One-click state reset before each judge table visit',
            hoursLabel: 'H20–H30',
          },
          {
            id: 'dr-p3-t3',
            teammateId: 'priya',
            title: 'Run end-to-end QA script across all filter combinations',
            deliverable: 'Bug list cleared with verified shelter counts',
            hoursLabel: 'H20–H30',
          },
          {
            id: 'dr-p3-t4',
            teammateId: 'marcus',
            title: 'Capture high-res UI screenshots & record backup demo clip',
            deliverable: 'Devpost media pack + 90-second fallback video',
            hoursLabel: 'H20–H30',
          },
        ],
      },
      {
        id: 'dr-p4',
        order: 4,
        name: 'Demo & Pitch Freeze',
        windowLabel: 'H30–H36',
        objective:
          'Lock production build at Hour 30, submit early, and rehearse Q&A on data verification and resilience.',
        tasks: [
          {
            id: 'dr-p4-t1',
            teammateId: 'sofia',
            title: 'Freeze frontend bundle & verify live demo browser tabs',
            deliverable: 'Production build verified on laptop + phone',
            hoursLabel: 'H30–H36',
          },
          {
            id: 'dr-p4-t2',
            teammateId: 'kenji',
            title: 'Clean README & architecture diagram notes for technical judges',
            deliverable: 'Clear repo overview explaining scope discipline',
            hoursLabel: 'H30–H36',
          },
          {
            id: 'dr-p4-t3',
            teammateId: 'priya',
            title: 'Finalize Devpost submission & prepare civic-impact Q&A',
            deliverable: 'Submission locked 90 minutes before cutoff',
            hoursLabel: 'H30–H36',
          },
          {
            id: 'dr-p4-t4',
            teammateId: 'marcus',
            title: 'Run 4 timed pitch rehearsals with live click choreography',
            deliverable: 'Seamless 3-minute live demo + crisp handoffs',
            hoursLabel: 'H30–H36',
          },
        ],
      },
    ],
  },
  {
    id: 'campus-study-12h',
    shortLabel: '12h Campus Study Sprint',
    title: 'CramSync — 12h Campus Study Sprint',
    tagline: 'Exam-week study table matcher & shared topic sprint board',
    durationHours: 12,
    eventFormat: '12-Hour Two-Person Rapid Sprint',
    problemSummary:
      'During finals week, students waste 45 minutes texting group chats just to find who is studying the same exam on campus. CramSync lets students filter active library tables by course code and divide chapter checklists in under 60 seconds.',
    demoGoal:
      'Show a student picking CS-201, joining an active 2nd-floor library table, and checking off shared exam review topics live.',
    roster: [
      {
        id: 'chloe',
        name: 'Chloe Park',
        initials: 'CP',
        roleFocus: 'No-Code / Frontend Build',
        skills: ['No-Code / Frontend', 'Fast UI Assembly', 'Component State'],
      },
      {
        id: 'tariq',
        name: 'Tariq Hassan',
        initials: 'TH',
        roleFocus: 'Research, Seed Data & Pitch',
        skills: ['Pitching & Research', 'Campus Interviews', 'Demo Storytelling'],
      },
    ],
    scopeItems: [
      {
        id: 'cs-mvp-1',
        bucket: 'locked',
        title: 'Seeded Catalog of 12 Real Campus Courses & Library Rooms',
        description:
          'Authentic exam-week courses (CS-201, BIO-110, ECON-204) paired with real quiet-zone and whiteboard room labels.',
        ownerName: 'Tariq',
        estimatedHours: '1.0h',
        done: true,
      },
      {
        id: 'cs-mvp-2',
        bucket: 'locked',
        title: 'Course-Code Filter & Active Study Table Cards',
        description:
          'Instant course filter showing table location, seat count, current focus chapter, and one-click join state.',
        ownerName: 'Chloe',
        estimatedHours: '2.5h',
        done: true,
      },
      {
        id: 'cs-mvp-3',
        bucket: 'locked',
        title: 'Shared Exam Topic Checklist per Study Table',
        description:
          'Clean chapter breakdown inside each table so teammates claim topics and see group readiness at a glance.',
        ownerName: 'Chloe',
        estimatedHours: '2.0h',
        done: true,
      },
      {
        id: 'cs-mvp-4',
        bucket: 'locked',
        title: '2-Minute Live Walkthrough & Submission Pack',
        description:
          'Tight 4-slide pitch, live click script, and crisp screenshots ready for rapid judging.',
        ownerName: 'Tariq',
        estimatedHours: '1.5h',
        done: false,
      },
      {
        id: 'cs-stretch-1',
        bucket: 'stretch',
        title: '25-Minute Sprint Timer per Table Card',
        description:
          'Optional Pomodoro focus badge showing when the group takes its next break.',
        ownerName: 'Chloe',
        estimatedHours: '1.5h',
        stretchGate: 'Only add if core matcher + checklist finishes before Hour 7.',
      },
      {
        id: 'cs-stretch-2',
        bucket: 'stretch',
        title: 'Copyable Group-Chat Invite Snippet',
        description:
          'Generates a clean 1-line text message ("Studying CS-201 @ Library 3B") to paste into Discord or WhatsApp.',
        ownerName: 'Tariq & Chloe',
        estimatedHours: '1.0h',
        stretchGate: 'Quick bonus if testing finishes early.',
      },
      {
        id: 'cs-kill-1',
        bucket: 'kill',
        title: 'Real-Time Voice & Video Study Rooms',
        description:
          'Embedded live audio/video calling with screen sharing inside every study group.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 9h',
        trapReason:
          'WebRTC signaling, permissions, and audio echo debugging will eat the entire 12-hour clock before a single judge sees it.',
      },
      {
        id: 'cs-kill-2',
        bucket: 'kill',
        title: 'Full University Portal Single Sign-On (SSO)',
        description:
          'Live campus registrar login and automated course roster scraping.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 5h',
        trapReason:
          'Impossible without university IT admin approval—use a fast course code + first-name entry instead.',
      },
      {
        id: 'cs-kill-3',
        bucket: 'kill',
        title: 'AI PDF Textbook Ingestion & Vector Search',
        description:
          'Uploading 400-page course textbooks to generate custom study guides on the fly.',
        ownerName: 'Cut by Team',
        estimatedHours: 'Saved 6h',
        trapReason:
          'PDF parsing and chunking errors will derail a 12-hour sprint. Pre-seed 3 crisp exam outlines to prove the workflow.',
      },
    ],
    phases: [
      {
        id: 'cs-p1',
        order: 1,
        name: 'Align & Lock Scope',
        windowLabel: 'H00–H1.5',
        objective:
          'Agree on the 2-screen flow (Table Matcher -> Shared Topic Checklist) and cut WebRTC + SSO immediately.',
        tasks: [
          {
            id: 'cs-p1-t1',
            teammateId: 'chloe',
            title: 'Set up app frame, typography & course filter bar',
            deliverable: 'Clean dark/light scaffold with responsive card grid',
            hoursLabel: 'H00–H1.5',
            done: true,
          },
          {
            id: 'cs-p1-t2',
            teammateId: 'tariq',
            title: 'Write 12 campus course tables & exam topic checklists',
            deliverable: 'Ready-to-paste JSON data with realistic exam topics',
            hoursLabel: 'H00–H1.5',
            done: true,
          },
        ],
      },
      {
        id: 'cs-p2',
        order: 2,
        name: 'Core Build',
        windowLabel: 'H1.5–H6.5',
        objective:
          'Ship the complete clickable matcher and shared checklist while Tariq locks problem evidence and slides.',
        tasks: [
          {
            id: 'cs-p2-t1',
            teammateId: 'chloe',
            title: 'Build course filter, join-table toggle & topic checklist',
            deliverable: 'End-to-end clickable workflow in browser',
            hoursLabel: 'H1.5–H6.5',
            done: true,
          },
          {
            id: 'cs-p2-t2',
            teammateId: 'tariq',
            title: 'Run 5 quick hallway student checks & draft 4-slide pitch',
            deliverable: 'Real student quotes + crisp value proposition slides',
            hoursLabel: 'H1.5–H6.5',
            done: true,
          },
        ],
      },
      {
        id: 'cs-p3',
        order: 3,
        name: 'Integration & Polish',
        windowLabel: 'H6.5–H9.5',
        objective:
          'Load final realistic course outlines, test mobile screen sizes, and record a 60-second fallback video.',
        tasks: [
          {
            id: 'cs-p3-t1',
            teammateId: 'chloe',
            title: 'Polish spacing, empty filter states & mobile tap targets',
            deliverable: 'Zero visual glitches on phone and laptop screens',
            hoursLabel: 'H6.5–H9.5',
            done: true,
          },
          {
            id: 'cs-p3-t2',
            teammateId: 'tariq',
            title: 'Record 60-second walkthrough clip & write submission blurb',
            deliverable: 'Backup video + polished Devpost description',
            hoursLabel: 'H6.5–H9.5',
            done: false,
          },
        ],
      },
      {
        id: 'cs-p4',
        order: 4,
        name: 'Demo & Pitch Freeze',
        windowLabel: 'H9.5–H12',
        objective:
          'Stop coding at Hour 9.5, submit cleanly, and rehearse a sharp 2-minute pitch.',
        tasks: [
          {
            id: 'cs-p4-t1',
            teammateId: 'chloe',
            title: 'Freeze code & verify live demo link on judge Wi-Fi',
            deliverable: 'Verified live URL + clean initial filter state',
            hoursLabel: 'H9.5–H12',
          },
          {
            id: 'cs-p4-t2',
            teammateId: 'tariq',
            title: 'Submit early & run 3 timed pitch rehearsals together',
            deliverable: 'Confident 2-minute demo with zero rushed slides',
            hoursLabel: 'H9.5–H12',
          },
        ],
      },
    ],
  },
];
