import { OnboardingAnswers, WeekDay } from '../types/onboarding';
import { TrainingPlan, PlanDay, RunSession, StrengthSession, RestSession, PlanPhase } from '../types/plan';
import { addDays, toISODate, getDayOfWeekIndex } from '../utils/dateUtils';
import { scheduleWeek, getDefaultLongRunDay, getDefaultIntervalDay } from './scheduler';
import { generateStrengthExercises } from './exercises';
import { generateId } from '../utils/formatters';

const CYCLE_WEEKS = 4;
// Rolling 4-week cycle: Volume → Intensity → Volume → Deload
const CYCLE_PHASES: PlanPhase[] = ['volume', 'intensity', 'volume', 'deload'];

interface ModeCConfig {
  runDays: number;
  strengthDays: number;
  subMode: 'C1' | 'C2' | 'C3';
}

function getModeCConfig(primaryGoal: OnboardingAnswers['primaryGoal']): ModeCConfig {
  switch (primaryGoal) {
    case 'run-biased':
      return { runDays: 4, strengthDays: 2, subMode: 'C1' };
    case 'lift-biased':
      return { runDays: 3, strengthDays: 3, subMode: 'C2' };
    case 'balanced':
    default:
      return { runDays: 3, strengthDays: 3, subMode: 'C3' };
  }
}

/**
 * Mode C: Hybrid Maintainer — rolling 4-week cycle plan.
 * Generates 4 weeks initially; the plan is designed to repeat.
 */
export function generateModeCPlan(
  answers: OnboardingAnswers,
  startDate: Date,
): TrainingPlan {
  const config = getModeCConfig(answers.primaryGoal);
  const availableDays = answers.availableDays;
  const longRunDay = getDefaultLongRunDay(availableDays);
  const intervalDay = getDefaultIntervalDay(availableDays, longRunDay);

  // Base volume: ~20 km/week for hybrid maintainers
  let baseWeeklyKm = 20;

  const days: PlanDay[] = [];

  for (let week = 0; week < CYCLE_WEEKS; week++) {
    const weekStart = addDays(startDate, week * 7);
    const phase = CYCLE_PHASES[week];

    // Volume scaling per phase
    let weeklyKm: number;
    switch (phase) {
      case 'volume':
        weeklyKm = baseWeeklyKm * (week === 0 ? 1.0 : 1.05); // +5% second volume week
        break;
      case 'intensity':
        weeklyKm = baseWeeklyKm * 0.9; // slightly less volume, more intensity
        break;
      case 'deload':
        weeklyKm = baseWeeklyKm * 0.6;
        break;
      default:
        weeklyKm = baseWeeklyKm;
    }

    // Include intervals during intensity weeks
    const hasIntervals = phase === 'intensity';

    const weekSchedule = scheduleWeek(
      availableDays,
      config.runDays,
      config.strengthDays,
      longRunDay,
      hasIntervals ? intervalDay : undefined,
    );

    // Strength progression: normal in volume/intensity, reduced in deload
    const strengthLevel = phase === 'deload' ? 'beginner' as const : 'intermediate' as const;

    for (let d = 0; d < 7; d++) {
      const date = addDays(weekStart, d);
      const dateStr = toISODate(date);
      const dowIndex = getDayOfWeekIndex(date);
      const allDays: WeekDay[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
      const dayName = allDays[dowIndex];
      const slot = weekSchedule.find((s) => s.day === dayName);

      let session: RunSession | StrengthSession | RestSession;

      if (!slot || slot.type === 'rest') {
        session = { type: 'rest', description: 'Rest & recover' };
      } else if (slot.type === 'run') {
        if (slot.runType === 'long') {
          const longDist = Math.round(weeklyKm * 0.35 * 10) / 10;
          session = {
            type: 'run',
            runType: 'long',
            distanceKm: longDist,
            durationMin: Math.round(longDist * 6.5),
            description: `Long run: ${longDist} km at easy pace`,
          };
        } else if (slot.runType === 'interval' && phase === 'intensity') {
          const intervalKm = Math.round(weeklyKm * 0.15 * 10) / 10;
          session = {
            type: 'run',
            runType: 'interval',
            distanceKm: intervalKm + 2,
            durationMin: Math.round((intervalKm + 2) * 5.5),
            description: `Intervals: ${Math.ceil(intervalKm)} x 400m with recovery jog`,
            intervals: [{
              repeatCount: Math.ceil(intervalKm),
              workDurationSec: 120,
              restDurationSec: 90,
              intensity: '10K pace',
            }],
          };
        } else {
          const easyKm = Math.round(weeklyKm * 0.2 * 10) / 10;
          session = {
            type: 'run',
            runType: phase === 'deload' ? 'recovery' : 'easy',
            distanceKm: easyKm,
            durationMin: Math.round(easyKm * 6.5),
            description: phase === 'deload'
              ? `Recovery run: ${easyKm} km very easy`
              : `Easy run: ${easyKm} km at conversational pace`,
          };
        }
      } else {
        // Strength
        const focus = slot.strengthFocus ?? 'full';
        session = {
          type: 'strength',
          focus,
          exercises: generateStrengthExercises(focus, week + 1, strengthLevel),
          durationMin: phase === 'deload' ? 25 : 35,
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

    // Progressive overload for next cycle
    baseWeeklyKm *= 1.05;
  }

  return {
    id: generateId(),
    mode: 'C',
    subMode: config.subMode,
    createdAt: new Date().toISOString(),
    startDate: toISODate(startDate),
    endDate: toISODate(addDays(startDate, CYCLE_WEEKS * 7 - 1)),
    totalWeeks: CYCLE_WEEKS,
    days,
    currentWeek: 1,
    repeating: true,
  };
}
