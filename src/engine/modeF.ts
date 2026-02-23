import { OnboardingAnswers, WeekDay } from '../types/onboarding';
import { TrainingPlan, PlanDay, RunSession, StrengthSession, RestSession } from '../types/plan';
import { addDays, toISODate, getDayOfWeekIndex } from '../utils/dateUtils';
import { generateStrengthExercises } from './exercises';
import { generateId } from '../utils/formatters';

const RECOVERY_WEEKS = 4;

/**
 * Mode F: Post-Race Recovery — 4-week mandatory recovery block.
 * Week 1: Walking only
 * Week 2: 2-3 short easy runs (3-5 km)
 * Week 3: Easy running + light strength
 * Week 4: Easy 12-15 km week
 */
export function generateModeFPlan(
  availableDays: WeekDay[],
  startDate: Date,
): TrainingPlan {
  const days: PlanDay[] = [];

  for (let week = 0; week < RECOVERY_WEEKS; week++) {
    const weekStart = addDays(startDate, week * 7);
    const allDays: WeekDay[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

    for (let d = 0; d < 7; d++) {
      const date = addDays(weekStart, d);
      const dateStr = toISODate(date);
      const dowIndex = getDayOfWeekIndex(date);
      const dayName = allDays[dowIndex];
      const isAvailable = availableDays.includes(dayName);

      let session: RunSession | StrengthSession | RestSession;

      if (week === 0) {
        // Week 1: Walking only on available days, rest otherwise
        if (isAvailable) {
          session = {
            type: 'run',
            runType: 'walk-run',
            distanceKm: 3,
            durationMin: 30,
            description: 'Easy walk: 30 minutes at comfortable pace. Focus on recovery.',
          };
        } else {
          session = { type: 'rest', description: 'Rest & recover from your race' };
        }
      } else if (week === 1) {
        // Week 2: 2-3 short easy runs
        const runDayIndices = availableDays.slice(0, 3);
        if (runDayIndices.includes(dayName)) {
          const dist = 3 + Math.random() * 2; // 3-5 km
          const roundedDist = Math.round(dist * 10) / 10;
          session = {
            type: 'run',
            runType: 'easy',
            distanceKm: roundedDist,
            durationMin: Math.round(roundedDist * 7),
            description: `Short easy run: ${roundedDist} km. Keep it conversational.`,
          };
        } else {
          session = { type: 'rest', description: 'Rest & recover' };
        }
      } else if (week === 2) {
        // Week 3: Easy running + light strength
        const runDayIndices = availableDays.slice(0, 3);
        const strengthDayIndices = availableDays.slice(3, 4);
        if (runDayIndices.includes(dayName)) {
          session = {
            type: 'run',
            runType: 'easy',
            distanceKm: 4,
            durationMin: 28,
            description: 'Easy run: 4 km at conversational pace',
          };
        } else if (strengthDayIndices.includes(dayName)) {
          session = {
            type: 'strength',
            focus: 'full',
            exercises: generateStrengthExercises('full', 1, 'beginner'),
            durationMin: 20,
          };
        } else {
          session = { type: 'rest', description: 'Rest & recover' };
        }
      } else {
        // Week 4: Easy 12-15 km week
        const runDayIndices = availableDays.slice(0, 3);
        const strengthDayIndices = availableDays.slice(3, 5);
        if (runDayIndices.includes(dayName)) {
          const dist = Math.round((13 / 3) * 10) / 10; // ~4.3 km per run, totaling ~13 km
          session = {
            type: 'run',
            runType: 'easy',
            distanceKm: dist,
            durationMin: Math.round(dist * 6.5),
            description: `Easy run: ${dist} km at comfortable pace`,
          };
        } else if (strengthDayIndices.includes(dayName)) {
          session = {
            type: 'strength',
            focus: 'full',
            exercises: generateStrengthExercises('full', 1, 'beginner'),
            durationMin: 25,
          };
        } else {
          session = { type: 'rest', description: 'Rest & recover' };
        }
      }

      days.push({
        date: dateStr,
        weekNumber: week + 1,
        dayOfWeek: dowIndex,
        session,
        completed: false,
        phase: 'recovery',
      });
    }
  }

  return {
    id: generateId(),
    mode: 'F',
    createdAt: new Date().toISOString(),
    startDate: toISODate(startDate),
    endDate: toISODate(addDays(startDate, RECOVERY_WEEKS * 7 - 1)),
    totalWeeks: RECOVERY_WEEKS,
    days,
    currentWeek: 1,
  };
}
