import { PlanDay, RunSession, StrengthSession, RestSession } from '../types/plan';
import { WeekDay } from '../types/onboarding';
import { addDays } from '../utils/dateUtils';
import { toISODate, getDayOfWeekIndex } from '../utils/dateUtils';
import { generateStrengthExercises } from './exercises';
import { WEEKDAY_INDEX } from './types';

/**
 * Generate a 2-3 week taper block before race day.
 * Reduces volume by 40% week 1, 60% week 2, 80% week 3 (if 3-week taper).
 */
export function generateTaperBlock(
  raceDate: Date,
  taperWeeks: number,
  peakWeeklyKm: number,
  availableDays: WeekDay[],
  startWeekNumber: number,
): PlanDay[] {
  const days: PlanDay[] = [];
  const reductions = taperWeeks === 3 ? [0.6, 0.4, 0.2] : [0.5, 0.25];

  for (let w = 0; w < taperWeeks; w++) {
    const weekStart = addDays(raceDate, -(taperWeeks - w) * 7);
    const volumeMultiplier = reductions[w];
    const weekKm = peakWeeklyKm * volumeMultiplier;

    for (let d = 0; d < 7; d++) {
      const date = addDays(weekStart, d);
      const dateStr = toISODate(date);
      const dowIndex = getDayOfWeekIndex(date);
      const allDays: WeekDay[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
      const dayName = allDays[dowIndex];
      const isAvailable = availableDays.includes(dayName);

      let session: RunSession | StrengthSession | RestSession;

      if (!isAvailable) {
        session = { type: 'rest', description: 'Rest day' };
      } else if (d === 5 || d === 6) {
        // Weekend: short easy run
        session = {
          type: 'run',
          runType: 'easy',
          distanceKm: Math.round(weekKm * 0.3 * 10) / 10,
          durationMin: Math.round(weekKm * 0.3 * 6),
          description: `Easy taper run - ${Math.round(weekKm * 0.3 * 10) / 10} km`,
        };
      } else if (d % 2 === 0 && isAvailable) {
        // Easy run days
        session = {
          type: 'run',
          runType: 'recovery',
          distanceKm: Math.round(weekKm * 0.2 * 10) / 10,
          durationMin: Math.round(weekKm * 0.2 * 6),
          description: `Recovery taper run - keep it easy`,
        };
      } else if (isAvailable) {
        // Light strength
        session = {
          type: 'strength',
          focus: 'core',
          exercises: generateStrengthExercises('core', startWeekNumber + w),
          durationMin: 20,
        };
      } else {
        session = { type: 'rest', description: 'Rest day - trust the taper' };
      }

      days.push({
        date: dateStr,
        weekNumber: startWeekNumber + w,
        dayOfWeek: dowIndex,
        session,
        completed: false,
        phase: 'taper',
      });
    }
  }

  return days;
}
