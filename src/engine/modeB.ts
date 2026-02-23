import { OnboardingAnswers, WeekDay } from '../types/onboarding';
import { TrainingPlan, PlanDay, RunSession, StrengthSession, RestSession, PlanPhase } from '../types/plan';
import { addDays, toISODate, getDayOfWeekIndex, differenceInWeeks, parseISO } from '../utils/dateUtils';
import { scheduleWeek, getDefaultLongRunDay, getDefaultIntervalDay } from './scheduler';
import { generateStrengthExercises } from './exercises';
import { generateTaperBlock } from './taperBlock';
import { generateId } from '../utils/formatters';
import { indianRaces } from '../data/races';

/**
 * Mode B: Dynamic race-goal plan.
 * Back-calculated from race date.
 * Phases: Base (30%) → Build (35%) → Peak (15%) → Taper (20%)
 */

function getPhaseDistribution(totalWeeks: number) {
  const taperWeeks = totalWeeks >= 16 ? 3 : 2;
  const remainingWeeks = totalWeeks - taperWeeks;
  const baseWeeks = Math.max(2, Math.round(remainingWeeks * 0.35));
  const buildWeeks = Math.max(2, Math.round(remainingWeeks * 0.40));
  const peakWeeks = Math.max(1, remainingWeeks - baseWeeks - buildWeeks);
  return { baseWeeks, buildWeeks, peakWeeks, taperWeeks };
}

/** Derive a training level from fitnessProfile */
function deriveLevel(answers: OnboardingAnswers): 'beginner' | 'intermediate' | 'advanced' {
  switch (answers.fitnessProfile) {
    case 'new':
      return 'beginner';
    case 'runner':
    case 'lifter':
      return 'intermediate';
    case 'both':
      return 'advanced';
    default:
      return 'beginner';
  }
}

function getWeeklyKm(
  phase: PlanPhase,
  weekInPhase: number,
  phaseWeeks: number,
  raceDistanceKm: number,
  level: 'beginner' | 'intermediate' | 'advanced',
  startingWeeklyKm?: number,
): number {
  const baseMultiplier = level === 'beginner' ? 0.8 : level === 'intermediate' ? 1.0 : 1.2;
  let baseKm: number;

  if (startingWeeklyKm) {
    // Use actual current weekly km from onboarding Q4
    baseKm = startingWeeklyKm;
  } else {
    // Fallback: estimate from race distance
    if (raceDistanceKm <= 10) baseKm = 15;
    else if (raceDistanceKm <= 21.1) baseKm = 25;
    else if (raceDistanceKm <= 42.195) baseKm = 35;
    else baseKm = 45;
    baseKm *= baseMultiplier;
  }

  const progress = weekInPhase / Math.max(1, phaseWeeks);

  switch (phase) {
    case 'base':
      return baseKm + (baseKm * 0.3 * progress);
    case 'build':
      return baseKm * 1.3 + (baseKm * 0.4 * progress);
    case 'peak':
      return baseKm * 1.7;
    default:
      return baseKm;
  }
}

function getLongRunDistance(
  weeklyKm: number,
  phase: PlanPhase,
  raceDistanceKm: number,
  weekInPhase: number,
  phaseWeeks: number,
): number {
  const maxLongRun = Math.min(raceDistanceKm * 0.75, 35); // Cap at 35km
  const progress = weekInPhase / Math.max(1, phaseWeeks);

  switch (phase) {
    case 'base':
      return Math.round(weeklyKm * 0.3 * 10) / 10;
    case 'build':
      return Math.min(Math.round((weeklyKm * 0.35 + progress * 5) * 10) / 10, maxLongRun);
    case 'peak':
      return Math.min(Math.round(weeklyKm * 0.4 * 10) / 10, maxLongRun);
    default:
      return Math.round(weeklyKm * 0.25 * 10) / 10;
  }
}

export function generateModeBPlan(
  answers: OnboardingAnswers,
  startDate: Date,
): TrainingPlan {
  const raceDate = parseISO(answers.raceDate!);
  const totalWeeks = Math.max(8, Math.min(30, differenceInWeeks(raceDate, startDate)));
  const { baseWeeks, buildWeeks, peakWeeks, taperWeeks } = getPhaseDistribution(totalWeeks);

  const race = answers.raceId ? indianRaces.find((r) => r.id === answers.raceId) : null;
  const raceDistanceKm = race?.distanceKm ?? answers.customRaceDistance ?? 21.1;

  const availableDays = answers.availableDays;
  const longRunDay = getDefaultLongRunDay(availableDays);
  const intervalDay = getDefaultIntervalDay(availableDays, longRunDay);

  const level = deriveLevel(answers);

  const totalDays = availableDays.length;
  const runDays = Math.min(Math.max(3, Math.ceil(totalDays * 0.6)), 5);
  const strengthDays = Math.min(Math.max(1, totalDays - runDays), 2);

  // Add pace hint from pastRaceTime if available
  const paceHint = answers.pastRaceTime
    ? ` (based on recent race: ${answers.pastRaceTime})`
    : '';

  const days: PlanDay[] = [];
  const trainingWeeks = totalWeeks - taperWeeks;
  let peakWeeklyKm = 0;

  for (let week = 0; week < trainingWeeks; week++) {
    const weekStart = addDays(startDate, week * 7);

    // Determine phase
    let phase: PlanPhase;
    let weekInPhase: number;
    let phaseWeeks: number;

    if (week < baseWeeks) {
      phase = 'base';
      weekInPhase = week;
      phaseWeeks = baseWeeks;
    } else if (week < baseWeeks + buildWeeks) {
      phase = 'build';
      weekInPhase = week - baseWeeks;
      phaseWeeks = buildWeeks;
    } else {
      phase = 'peak';
      weekInPhase = week - baseWeeks - buildWeeks;
      phaseWeeks = peakWeeks;
    }

    const weeklyKm = getWeeklyKm(phase, weekInPhase, phaseWeeks, raceDistanceKm, level, answers.currentWeeklyKm);
    peakWeeklyKm = Math.max(peakWeeklyKm, weeklyKm);
    const longRunDist = getLongRunDistance(weeklyKm, phase, raceDistanceKm, weekInPhase, phaseWeeks);

    // Add interval workouts starting in build phase
    const hasIntervals = phase !== 'base' && intervalDay;

    const weekSchedule = scheduleWeek(
      availableDays,
      runDays,
      strengthDays,
      longRunDay,
      hasIntervals ? intervalDay : undefined,
    );

    for (let d = 0; d < 7; d++) {
      const date = addDays(weekStart, d);
      const dateStr = toISODate(date);
      const dowIndex = getDayOfWeekIndex(date);
      const allDaysArr: WeekDay[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
      const dayName = allDaysArr[dowIndex];
      const slot = weekSchedule.find((s) => s.day === dayName);

      let session: RunSession | StrengthSession | RestSession;

      if (!slot || slot.type === 'rest') {
        session = { type: 'rest', description: 'Rest & recover' };
      } else if (slot.type === 'run') {
        if (slot.runType === 'long') {
          session = {
            type: 'run',
            runType: 'long',
            distanceKm: longRunDist,
            durationMin: Math.round(longRunDist * 6.5),
            description: `Long run: ${longRunDist} km at easy pace${paceHint}`,
          };
        } else if (slot.runType === 'interval') {
          const intervalKm = Math.round(weeklyKm * 0.15 * 10) / 10;
          session = {
            type: 'run',
            runType: 'interval',
            distanceKm: intervalKm + 2, // warmup/cooldown
            durationMin: Math.round((intervalKm + 2) * 5.5),
            description: `Intervals: ${Math.ceil(intervalKm)} x 400m with 200m recovery jog${paceHint}`,
            intervals: [{
              repeatCount: Math.ceil(intervalKm),
              workDurationSec: phase === 'peak' ? 90 : 120,
              restDurationSec: 90,
              intensity: phase === 'peak' ? '5K pace' : '10K pace',
            }],
          };
        } else {
          // Easy/recovery run
          const easyKm = Math.round(weeklyKm * 0.15 * 10) / 10;
          session = {
            type: 'run',
            runType: 'easy',
            distanceKm: easyKm,
            durationMin: Math.round(easyKm * 6.5),
            description: `Easy run: ${easyKm} km at conversational pace`,
          };
        }
      } else {
        // Strength
        const focus = slot.strengthFocus ?? 'full';
        session = {
          type: 'strength',
          focus,
          exercises: generateStrengthExercises(focus, week + 1, level),
          durationMin: 30 + Math.floor(week / 4) * 5,
        };
      }

      days.push({
        date: dateStr,
        weekNumber: week + 1,
        dayOfWeek: dowIndex,
        session,
        completed: false,
        phase,
      });
    }
  }

  // Add taper block
  const taperDays = generateTaperBlock(
    raceDate,
    taperWeeks,
    peakWeeklyKm,
    availableDays,
    trainingWeeks + 1,
  );
  days.push(...taperDays);

  // Add race day
  const raceDateStr = toISODate(raceDate);
  days.push({
    date: raceDateStr,
    weekNumber: totalWeeks,
    dayOfWeek: getDayOfWeekIndex(raceDate),
    session: {
      type: 'run',
      runType: 'race',
      distanceKm: raceDistanceKm,
      description: `Race Day! ${race?.name ?? 'Race'} - ${raceDistanceKm} km`,
    },
    completed: false,
    phase: 'taper',
  });

  return {
    id: generateId(),
    mode: 'B',
    createdAt: new Date().toISOString(),
    startDate: toISODate(startDate),
    endDate: raceDateStr,
    totalWeeks,
    raceId: answers.raceId,
    raceDate: answers.raceDate,
    raceDistanceKm,
    days,
    currentWeek: 1,
  };
}
