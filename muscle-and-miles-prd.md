Here is the fully updated PRD as a markdown file incorporating everything from our discussions: [perforce](https://www.perforce.com/blog/alm/how-write-product-requirements-document-prd)

```markdown
# Product Requirements Document
## Muscle & Miles — MVP

**Version:** 2.0
**Date:** February 24, 2026
**Author:** Yash Sawant
**Status:** Draft

### Version History
| Version | Date | Changes |
|---|---|---|
| 1.0 | Feb 22, 2026 | Initial PRD |
| 2.0 | Feb 24, 2026 | Updated modes (A/B/C only), full onboarding flow, plan generation logic, all user journeys, edge cases |

---

## 1. Overview

Muscle & Miles is a hybrid fitness mobile app that combines personalized
running plans and strength training into a single, unified weekly schedule.
It targets two users: complete beginners who want to start hybrid fitness,
and runners training for a specific race. The app adapts plans based on
user progress, auto-syncs runs via Strava, and is positioned as the first
India-first hybrid fitness app — priced for the Indian market, loaded with
Indian race data.

**Tagline:** We turn casuals into competitors.

---

## 2. Problem Statement

- Runners use Strava or Nike Run Club for running but have no strength plan
- Gym-goers use Strong or Fitbod for lifting but have no running plan
- No single app intelligently schedules both together without conflict
- Existing hybrid apps (Athleo, Edge) are built for advanced athletes —
  no beginner pathway exists
- All competitors are Western-priced and Western-race-focused —
  India has no native solution

---

## 3. Goals & Success Metrics

| Goal | Metric | MVP Target |
|---|---|---|
| User activation | Completes onboarding + generates plan | >80% of signups |
| Engagement | Logs at least 3 workouts in first week | >50% of activated users |
| Retention | Returns to app in Week 2 | >40% |
| Conversion | Free → Pro upgrade | >10% within 30 days |
| Validation | Waitlist signups before launch | 500+ |

---

## 4. Target Users

### Persona 1 — The Casual Starter
- **Who:** 22–32 year old, goes to gym occasionally, tried running once
  or twice, wants a structured plan to get fit properly
- **Pain:** Doesn't know how to combine running and lifting without
  overtraining or getting injured
- **Goal:** Build a consistent routine, run a 5K or 10K in 3–4 months
- **Mode:** A

### Persona 2 — The Race-Goal Runner
- **Who:** 25–38 year old, runs 15–25 km/week, has done a half marathon
  or 10K, wants to run a full marathon (Ladakh, Mumbai, Delhi)
- **Pain:** Has a running plan but no strength training integration —
  doing both independently causes scheduling conflicts and fatigue
- **Goal:** Cross a specific finish line with a target time
- **Mode:** B

### Persona 3 — The Hybrid Maintainer
- **Who:** 25–40 year old, already runs and lifts consistently,
  no race goal, wants intelligent structure to keep progressing in both
- **Pain:** Winging it week to week leads to imbalance —
  running suffers when lifting increases and vice versa
- **Goal:** Sustainable, progressive hybrid routine indefinitely
- **Mode:** C

---

## 5. User Modes

### Mode A — Hybrid Beginner
**Trigger:** fitnessProfile = new / runner / lifter AND hasRaceGoal = false

- Generates a fixed 10-week foundation plan — no race required
- Starts with walk/run intervals (if < 5km/week base) +
  bodyweight strength 3x/week
- Minor profile variants:
  - Runner: skips walk/run intervals, strength introduced Week 1
  - Lifter: keeps walk/run intervals Weeks 1–2, strength slightly
    reduced early to allow joint adaptation
- By Week 10: user can run 5K continuously and lift with basic weights
- At Week 10: prompted to pick a race goal → transitions to Mode B

### Mode B — Race-Goal Runner
**Trigger:** hasRaceGoal = true (overrides all fitnessProfile values)

- User inputs: current weekly km, past race times (optional),
  race name/date/distance, available days/week
- Generates a personalized 8–30 week plan back-calculated from race date
- Strength sessions scheduled intelligently around key runs
  (no leg day before long run or interval day)
- Taper block auto-generated in final 2–3 weeks
- Altitude block auto-injected for races > 2,500m elevation

### Mode C — Hybrid Maintainer
**Trigger:** fitnessProfile = both AND hasRaceGoal = false

- Perpetual rolling 4-week cycle: Volume → Intensity → Volume → Deload
- Three sub-modes based on primaryGoal input:
  - C1 Run-Biased: 60:40 run/strength ratio, 4 runs/week, 2 strength
  - C2 Lift-Biased: 40:60 run/strength ratio, 2–3 runs/week, 3 strength
  - C3 Balanced: 50:50, 3 runs + 3 strength/week
- Progressive overload every cycle: +5% run volume and
  +2.5–5kg on compound lifts if RPE avg < 7
- Persistent "Set a race goal" CTA on home screen → upgrades to Mode B

### Mode F — Post-Race Recovery (System-Triggered)
**Trigger:** Race date passes for any Mode B user — not a user-selected mode

- Auto-triggered the day after race date
- 4-week mandatory recovery block replaces active plan:
  - Week 1: Walking only, no running
  - Week 2: 2–3 short easy runs (3–5 km), no intensity
  - Week 3: Return to easy running + light strength
  - Week 4: Easy 12–15 km week, assess readiness
- After Week 4: prompt "Ready for your next goal?" →
  re-triggers onboarding from Q2

---

## 6. Onboarding Flow

### Mode Routing Logic

```javascript
function determineMode(inputs) {
  const { fitnessProfile, hasRaceGoal } = inputs;

  if (hasRaceGoal) return "MODE_B"; // Race goal always overrides

  if (fitnessProfile === "new")    return "MODE_A";
  if (fitnessProfile === "runner") return "MODE_A"; // runner variant
  if (fitnessProfile === "lifter") return "MODE_A"; // lifter variant
  if (fitnessProfile === "both")   return "MODE_C";
}
```

### Question Flow Per Mode

| Question | Mode A | Mode B | Mode C |
|---|---|---|---|
| Q1: Fitness Profile | ✅ 1 of 3 | ✅ 1 of 6 | ✅ 1 of 2 |
| Q2: Race Goal? | ✅ 2 of 3 | ✅ 2 of 6 | — skipped |
| Q3: Pick Your Race | — | ✅ 3 of 6 | — |
| Q4: Current Weekly KM | — | ✅ 4 of 6 | — |
| Q5: Past Race Time | — | ✅ 5 of 6 (optional) | — |
| Q6: Days Available | ✅ 3 of 3 | ✅ 6 of 6 | ✅ 2 of 2 |

### All 7 User Journeys

**Journey 1 — New to Fitness, No Race → Mode A**
Splash → Q1 (new) → Q2 (no race) → Q3 days → Plan Preview → Auth → Home

**Journey 2 — Runner, No Lifting, No Race → Mode A (runner variant)**
Splash → Q1 (runner) → Q2 (no race) → Q3 days → Plan Preview → Auth → Home
Plan: running maintained at current volume, strength from Week 1

**Journey 3 — Lifter, No Running, No Race → Mode A (lifter variant)**
Splash → Q1 (lifter) → Q2 (no race) → Q3 days → Plan Preview → Auth → Home
Plan: walk/run Weeks 1–2, strength slightly reduced early weeks

**Journey 4 — Any Profile, Has Race Goal → Mode B**
Splash → Q1 (any) → Q2 (yes) → Q3 race → Q4 km → Q5 time (optional)
→ Q6 days → Plan Preview → Auth → Home

**Journey 5 — Already Does Both, No Race → Mode C**
Splash → Q1 (both) → Q2 (no race — skipped) → Q2 days
→ Plan Preview → Auth → Home (with persistent race CTA)

**Journey 6 — Already Does Both, Has Race → Mode B**
Splash → Q1 (both) → Q2 (yes) → Q3 race → Q4 km
→ Q5 days (past race time skipped for experienced users)
→ Plan Preview → Auth → Home

**Journey 7 — Post-Race Recovery → Mode F**
Triggered automatically day after race date passes.
Push notification → recovery plan auto-loads → 4-week block →
Week 4 prompt to set next goal → restart from Q2

### Edge Cases

| Scenario | Handling |
|---|---|
| User quits mid-onboarding | Progress saved locally, resumes from last screen |
| User goes back and changes Q1 | All subsequent answers reset, re-routes from Q1 |
| Race not in calendar | "Enter custom race" — manual name, date, distance, altitude |
| Race < 8 weeks away | Warning shown, shortened taper-only plan generated |
| Race > 30 weeks away | Plan capped at 30 weeks, activation date shown |
| 0 km + Mode B | Warning: "High risk without a running base" — user can override |
| 3 days + Full Marathon | Warning: "Minimum days for FM — 4–5 days strongly recommended" |
| Past race time skipped | Generic pace zones used, user prompted to add in profile |

### Plan Preview Screen (Pre-Auth)
Full generated plan shown BEFORE sign-up prompt.
User sees Week 1 day-by-day, peak week km, taper start, race week.
"Save my plan" CTA triggers auth flow.
This pattern — plan first, auth second — is the primary conversion lever.

---

## 7. Plan Generation Logic

### Hard Rules (All Modes)
1. Weekly km never increases more than 10% from previous build week
2. Every 4th week is a recovery week (~20% volume drop)
3. Long run is never reduced during recovery weeks — only total volume drops
4. strength_A (legs) never placed the day before long run or interval day
5. Missed sessions are skipped — never rescheduled into remaining days
6. Taper phase: volume only ever decreases, no exceptions
7. Altitude block auto-injected for any race above 2,500m elevation

### Mode A — Plan Logic

Pre-seeded 10-week template in DB. Adjusted only for availableDays
and fitnessProfile variant.

```javascript
const MODE_A_WEEKS = [
  { week: 1,  targetKm: 8,  longRunKm: 4,  runSessions: 3,
    strengthSessions: 3, phase: "foundation" },
  { week: 2,  targetKm: 10, longRunKm: 5,  runSessions: 3,
    strengthSessions: 3, phase: "foundation" },
  { week: 3,  targetKm: 12, longRunKm: 6,  runSessions: 3,
    strengthSessions: 3, phase: "foundation" },
  { week: 4,  targetKm: 8,  longRunKm: 4,  runSessions: 3,
    strengthSessions: 2, phase: "recovery"   },
  { week: 5,  targetKm: 15, longRunKm: 7,  runSessions: 3,
    strengthSessions: 3, phase: "build"      },
  { week: 6,  targetKm: 18, longRunKm: 9,  runSessions: 4,
    strengthSessions: 3, phase: "build"      },
  { week: 7,  targetKm: 20, longRunKm: 10, runSessions: 4,
    strengthSessions: 3, phase: "build"      },
  { week: 8,  targetKm: 14, longRunKm: 7,  runSessions: 3,
    strengthSessions: 2, phase: "recovery"   },
  { week: 9,  targetKm: 22, longRunKm: 11, runSessions: 4,
    strengthSessions: 3, phase: "peak"       },
  { week: 10, targetKm: 24, longRunKm: 12, runSessions: 4,
    strengthSessions: 2, phase: "peak"       },
];
```

Walk/Run Protocol (if currentWeeklyKm < 5):
- Weeks 1–2: 1 min run / 2 min walk x 8 intervals
- Weeks 3–4: 2 min run / 1 min walk x 8 intervals
- Week 5+: continuous running

### Mode B — Plan Logic

**Step 1: Calculate total plan weeks**
```javascript
function getPlanWeeks(raceDate) {
  const weeksUntilRace = Math.floor(
    (raceDate - new Date()) / (7 * 24 * 60 * 60 * 1000)
  );
  if (weeksUntilRace < 8)  return null;  // Too close — show warning
  if (weeksUntilRace > 30) return 30;    // Cap at 30 weeks
  return weeksUntilRace;
}
```

**Step 2: Define phase structure**
```javascript
function getPhases(totalWeeks, raceDistance) {
  const ratios = {
    "5K":  { base: 0.30, build: 0.30, peak: 0.25, taper: 0.15 },
    "10K": { base: 0.30, build: 0.30, peak: 0.25, taper: 0.15 },
    "HM":  { base: 0.27, build: 0.33, peak: 0.27, taper: 0.13 },
    "FM":  { base: 0.27, build: 0.33, peak: 0.27, taper: 0.13 },
  };
  const r = ratios[raceDistance];
  return {
    base:  Math.round(totalWeeks * r.base),
    build: Math.round(totalWeeks * r.build),
    peak:  Math.round(totalWeeks * r.peak),
    taper: Math.round(totalWeeks * r.taper),
  };
}
```

**Step 3: Calculate peak weekly KM**
```javascript
function getPeakWeeklyKm(raceDistance, currentWeeklyKm) {
  const peakTargets = {
    "5K":  { min: 25, max: 40 },
    "10K": { min: 35, max: 55 },
    "HM":  { min: 40, max: 60 },
    "FM":  { min: 50, max: 70 },
  };
  const target = peakTargets[raceDistance];
  const safePeak = Math.min(target.max, currentWeeklyKm * 2);
  return Math.max(safePeak, target.min);
}
```

**Step 4: Generate weekly volumes (3-Up 1-Down)**
```javascript
function generateWeeklyVolumes(phases, currentWeeklyKm, peakKm) {
  const weeks = [];
  let volume = currentWeeklyKm;
  const totalBuildWeeks = phases.base + phases.build + phases.peak;
  const increment = (peakKm - currentWeeklyKm) / (totalBuildWeeks * 0.75);
  let weekNumber = 1;

  for (let i = 0; i < totalBuildWeeks; i++) {
    const isRecoveryWeek = (i + 1) % 4 === 0;
    if (isRecoveryWeek) {
      volume = weeks[i - 2]?.targetKm ?? volume * 0.8;
      weeks.push({ weekNumber, targetKm: Math.round(volume),
        type: "recovery" });
    } else {
      volume = Math.min(volume + increment, peakKm);
      weeks.push({ weekNumber, targetKm: Math.round(volume),
        type: "build" });
    }
    weekNumber++;
  }

  let taperVolume = peakKm;
  for (let t = 0; t < phases.taper; t++) {
    taperVolume = taperVolume * 0.75;
    weeks.push({ weekNumber, targetKm: Math.round(taperVolume),
      type: "taper" });
    weekNumber++;
  }
  return weeks;
}
```

**Step 5: Calculate long run per week**
```javascript
function getLongRunKm(weeklyKm, weekType, raceDistance) {
  if (weekType === "recovery") return Math.round(weeklyKm * 0.30);
  if (weekType === "taper")    return Math.round(weeklyKm * 0.35);
  const longRunCaps = { "5K": 12, "10K": 18, "HM": 22, "FM": 35 };
  return Math.min(Math.round(weeklyKm * 0.28), longRunCaps[raceDistance]);
}
```

**Step 6: Assign daily sessions**
```javascript
const dayTemplates = {
  3: ["rest","run_easy","strength_A","rest","run_long","rest","rest"],
  4: ["rest","run_easy","strength_A","run_quality","rest","run_long","rest"],
  5: ["strength_A","run_easy","strength_B","run_quality","rest","run_long","run_easy"],
  6: ["strength_A","run_easy","strength_B","run_quality","run_easy","run_long","rest"],
};
// strength_A (legs) is always pre-validated to never precede
// run_long or run_quality in all templates above
```

**Step 7: Inject altitude block**
```javascript
function injectAltitudeBlock(plan, raceAltitude) {
  if (raceAltitude < 2500) return plan;
  const altitudeWeek = plan[plan.length - 3]; // 2 weeks before race week
  altitudeWeek.altitudeFlag = true;
  altitudeWeek.altitudeNotes = [
    "Arrive at race city by Day 1 of this week",
    "Days 1–3: Walk only. No running.",
    "Days 4–5: Easy 20-min jog — monitor breathing",
    "Days 6–7: Short strides at race venue",
    "Race week: Start 20–30 sec/km slower than training pace",
  ];
  return plan;
}
```

### Mode C — Plan Logic

Rolling 4-week cycle, repeats indefinitely.

```javascript
const CYCLE_STRUCTURE = {
  week1: { focus: "volume",    runLoad: "normal",   strengthLoad: "moderate" },
  week2: { focus: "intensity", runLoad: "reduced",  strengthLoad: "heavy"    },
  week3: { focus: "volume",    runLoad: "peak",     strengthLoad: "moderate" },
  week4: { focus: "deload",    runLoad: "70%",      strengthLoad: "60%"      },
};

// After every completed cycle:
// Running: +5% weekly km if RPE avg < 7
// Strength: +2.5–5kg on compound lifts if all sets completed
```

Sub-mode weekly templates (5 days):

C1 Run-Biased:
Mon Strength A | Tue Easy Run | Wed Easy Run | Thu Quality Run |
Fri Rest | Sat Long Run | Sun Rest

C2 Lift-Biased:
Mon Strength A | Tue Easy Run | Wed Strength B | Thu Strength C |
Fri Rest | Sat Long Run | Sun Rest

C3 Balanced:
Mon Strength A | Tue Easy Run | Wed Strength B | Thu Quality Run |
Fri Rest | Sat Long Run | Sun Rest

### Strength Progression Across Phases

```javascript
const strengthPhaseConfig = {
  foundation: { sets: 3, reps: "10–12", load: "bodyweight–light",
    focus: "form + habit"    },
  base:       { sets: 3, reps: "10–12", load: "light–moderate",
    focus: "endurance"       },
  build:      { sets: 3, reps: "8–10",  load: "moderate",
    focus: "hypertrophy"     },
  peak:       { sets: 4, reps: "5–6",   load: "heavy",
    focus: "strength + power"},
  taper:      { sets: 2, reps: "8–10",  load: "moderate",
    focus: "maintenance"     },
};
// Auto-flag: if user logs all sets with RPE < 7 → prompt to
// increase weight next session
```

### Adaptive Replanning (V1.1 — Should Have)

```javascript
function replan(missedWeek, remainingWeeks) {
  // Rule 1: Never reschedule missed sessions — skip and move on
  // Rule 2: Reduce next week's km by 10%
  // Rule 3: Never extend plan beyond race date
  // Rule 4: If taper started — never increase volume
  // Rule 5: 2+ consecutive missed weeks → "Plan at Risk" alert
  return recalculateFromWeek(
    { targetKm: missedWeek.targetKm * 0.90, longRunKm: missedWeek.longRunKm },
    remainingWeeks
  );
}
```

### Logic Still To Be Defined (Backlog)
- Pace Zone Calculator: convert past race time to Zone 2,
  tempo, and interval paces
- Strength Exercise Selector: which exercises appear each week
  and how they progress
- Mode C Sub-mode weighting: exact run km targets per sub-mode
  per available days

---

## 8. Feature List (MoSCoW)

### Must-Have (MVP)

#### Onboarding Flow
- 7 distinct user journeys (see Section 6)
- Plan generated in <3 seconds
- Plan preview shown before auth
- Acceptance criteria: >80% of users who reach plan preview
  complete sign-up

#### Training Plan Engine
- Mode A: 10-week fixed template with profile variants
- Mode B: Dynamic 8–30 week race plan
- Mode C: Perpetual rolling 4-week cycle
- Hard scheduling rules enforced on all plans
- Acceptance criteria: strength_A never placed before long run
  or interval day in any generated plan

#### Training Calendar View
- Full week view (primary) + full plan scroll view
- Each day: session type, estimated duration, key focus
- Completed = checkmark, Missed = reschedule prompt

#### Workout Log — Runs
- Manual: distance, duration, RPE 1–10, notes
- Strava OAuth + webhook auto-sync
- Acceptance criteria: Strava run syncs within 60 seconds

#### Workout Log — Strength
- Pre-populated exercise list per session
- Tap to mark complete
- Optional: log weight + reps per set

#### Progress Dashboard
- Weekly km logged vs target (progress bar)
- Long run progression chart (last 8 weeks)
- Strength sessions completed this week
- Streak counter
- Phase indicator (e.g. "Week 6 of 26 — Build Phase")

#### Indian Race Calendar
- 20+ major Indian races with name, date, location,
  distance options, altitude
- "Train for this race" CTA → triggers Mode B with race pre-filled

#### User Auth
- Email + password
- Google OAuth (primary CTA)
- Profile: name, city, date of birth

---

### Should-Have (V1.1)

- **Adaptive replanning** — missed 3+ sessions triggers
  automatic plan recalculation
- **Altitude prep mode** — acclimatization block for races
  above 2,500m (Ladakh, Manali, Spiti)
- **Push notifications** — daily workout reminder at user-set time
- **Razorpay integration** — Pro tier at ₹399/month,
  supports UPI, cards, netbanking
- **Beginner exercise video library** — 30-second demo clips
  per strength exercise

---

## 9. Technical Requirements

### Platform
- iOS + Android via React Native + Expo
- Minimum iOS 15, Android 10

### Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React Native + Expo + NativeWind |
| Navigation | Expo Router |
| Backend / DB | Supabase (PostgreSQL + Auth + Realtime) |
| Run Sync | Strava API (OAuth 2.0 + Webhooks) |
| Payments | Razorpay (INR, UPI, cards) |
| Analytics | PostHog (self-hosted or cloud free tier) |
| Notifications | Expo Push Notifications |

### Core Data Models

```sql
users
  id, email, name, city, dob, fitness_profile,
  mode, plan_id, strava_connected, created_at

training_plans
  id, user_id, mode, race_id, total_weeks,
  current_week, status, generated_at

training_weeks
  id, plan_id, week_number, phase, target_km,
  long_run_km, run_sessions, strength_sessions,
  altitude_flag, altitude_notes

daily_sessions
  id, plan_id, week_number, day_index, session_type,
  estimated_duration, details, status, date

workout_logs
  id, user_id, date, type, distance_km, duration,
  pace_min_km, rpe, exercises_completed,
  strava_activity_id, notes

strava_connections
  id, user_id, access_token, refresh_token, expires_at

races
  id, name, date, location, city, state, distances[],
  altitude, is_featured
```

---

