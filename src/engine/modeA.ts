import { OnboardingAnswers, WeekDay } from '../types/onboarding';
import { TrainingPlan, PlanDay, RunSession, StrengthSession, RestSession } from '../types/plan';
import { addDays, toISODate, getDayOfWeekIndex } from '../utils/dateUtils';
import { scheduleWeek, getDefaultLongRunDay } from './scheduler';
import { generateStrengthExercises } from './exercises';
import { generateId } from '../utils/formatters';

const TOTAL_WEEKS = 10;

// Walk/run progression over 10 weeks (walk sec / run sec)
const WALK_RUN_PROGRESSION = [
  { walkSec: 60, runSec: 30, totalMin: 20 },   // Week 1
  { walkSec: 60, runSec: 60, totalMin: 22 },   // Week 2
  { walkSec: 45, runSec: 90, totalMin: 24 },   // Week 3
  { walkSec: 30, runSec: 120, totalMin: 25 },  // Week 4
  { walkSec: 30, runSec: 180, totalMin: 26 },  // Week 5
  { walkSec: 30, runSec: 240, totalMin: 28 },  // Week 6
  { walkSec: 0, runSec: 300, totalMin: 25 },   // Week 7 (continuous 5 min)
  { walkSec: 0, runSec: 480, totalMin: 28 },   // Week 8 (continuous 8 min)
  { walkSec: 0, runSec: 600, totalMin: 30 },   // Week 9 (continuous 10 min)
  { walkSec: 0, runSec: 900, totalMin: 30 },   // Week 10 (continuous 15 min)
];

// Easy run distances that progress
const EASY_DISTANCES = [2, 2.5, 3, 3, 3.5, 4, 4, 4.5, 5, 5];
const LONG_DISTANCES = [0, 0, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5]; // Start long runs week 3

// Runner variant: skip walk/run, start with easy runs, strength from Week 1
const RUNNER_EASY_DISTANCES = [3, 3.5, 4, 4, 4.5, 5, 5, 5.5, 6, 6];
const RUNNER_LONG_DISTANCES = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8]; // Long runs from Week 1

export function generateModeAPlan(
  answers: OnboardingAnswers,
  startDate: Date
): TrainingPlan {
  const days: PlanDay[] = [];
  const availableDays = answers.availableDays;
  const longRunDay = getDefaultLongRunDay(availableDays);
  const isRunner = answers.fitnessProfile === 'runner';
  const isLifter = answers.fitnessProfile === 'lifter';

  // Determine run/strength split based on available days
  const totalDays = availableDays.length;
  const runDays = Math.min(Math.max(2, Math.ceil(totalDays * 0.6)), 4);
  const strengthDays = Math.min(Math.max(1, totalDays - runDays), 2);

  for (let week = 0; week < TOTAL_WEEKS; week++) {
    const weekStart = addDays(startDate, week * 7);

    // Runner variant: long runs from week 1
    // Default/lifter: long runs from week 3
    const longRunStartWeek = isRunner ? 0 : 2;
    const weekSchedule = scheduleWeek(
      availableDays,
      runDays,
      strengthDays,
      week >= longRunStartWeek ? longRunDay : undefined,
    );

    const progression = WALK_RUN_PROGRESSION[week];
    const easyDist = isRunner ? RUNNER_EASY_DISTANCES[week] : EASY_DISTANCES[week];
    const longDist = isRunner ? RUNNER_LONG_DISTANCES[week] : LONG_DISTANCES[week];

    // Strength level: lifter starts slightly reduced (beginner for first 3 weeks)
    const strengthLevel = isLifter && week < 3 ? 'beginner' as const : 'beginner' as const;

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
        if (slot.runType === 'long' && longDist > 0) {
          session = {
            type: 'run',
            runType: 'long',
            distanceKm: longDist,
            durationMin: longDist * 7,
            description: `Long run: ${longDist} km at easy, conversational pace`,
          };
        } else {
          // Runner variant: no walk/run intervals, straight to easy running
          const useWalkRun = !isRunner && progression.walkSec > 0;
          session = {
            type: 'run',
            runType: useWalkRun ? 'walk-run' : 'easy',
            distanceKm: easyDist,
            durationMin: useWalkRun ? progression.totalMin : Math.round(easyDist * 6.5),
            description: useWalkRun
              ? `Walk/Run: ${progression.walkSec}s walk / ${progression.runSec}s run for ${progression.totalMin} min`
              : `Easy run: ${easyDist} km at comfortable pace`,
            intervals: useWalkRun
              ? [{
                  repeatCount: Math.floor((progression.totalMin * 60) / (progression.walkSec + progression.runSec)),
                  workDurationSec: progression.runSec,
                  restDurationSec: progression.walkSec,
                  intensity: 'comfortable',
                }]
              : undefined,
          };
        }
      } else {
        // Strength
        const focus = slot.strengthFocus ?? 'full';
        session = {
          type: 'strength',
          focus,
          exercises: generateStrengthExercises(focus, week + 1, strengthLevel),
          durationMin: 25 + Math.floor(week / 3) * 5, // 25-35 min progression
        };
      }

      days.push({
        date: dateStr,
        weekNumber: week + 1,
        dayOfWeek: dowIndex,
        session,
        completed: false,
        phase: week < 4 ? 'foundation' : week < 8 ? 'build' : 'peak',
      });
    }
  }

  return {
    id: generateId(),
    mode: 'A',
    createdAt: new Date().toISOString(),
    startDate: toISODate(startDate),
    endDate: toISODate(addDays(startDate, TOTAL_WEEKS * 7 - 1)),
    totalWeeks: TOTAL_WEEKS,
    days,
    currentWeek: 1,
  };
}
