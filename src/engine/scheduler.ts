import { WeekDay } from '../types/onboarding';
import { WEEKDAY_INDEX } from './types';

interface ScheduleSlot {
  day: WeekDay;
  type: 'run' | 'strength' | 'rest';
  runType?: 'easy' | 'long' | 'interval' | 'tempo' | 'recovery' | 'walk-run';
  strengthFocus?: 'upper' | 'lower' | 'full' | 'core';
}

/**
 * Core scheduling constraint: NEVER place a leg strength session (lower/full)
 * the day before a long run or interval day.
 */
export function scheduleWeek(
  availableDays: WeekDay[],
  runDaysNeeded: number,
  strengthDaysNeeded: number,
  longRunDay?: WeekDay,
  intervalDay?: WeekDay,
): ScheduleSlot[] {
  const allDays: WeekDay[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const schedule: ScheduleSlot[] = allDays.map((d) => ({ day: d, type: 'rest' }));

  const available = new Set(availableDays);

  // Place long run first (typically weekend)
  if (longRunDay && available.has(longRunDay)) {
    const slot = schedule.find((s) => s.day === longRunDay)!;
    slot.type = 'run';
    slot.runType = 'long';
  }

  // Place interval day
  if (intervalDay && available.has(intervalDay)) {
    const slot = schedule.find((s) => s.day === intervalDay)!;
    if (slot.type === 'rest') {
      slot.type = 'run';
      slot.runType = 'interval';
    }
  }

  // Fill remaining run days
  const assignedRuns = schedule.filter((s) => s.type === 'run').length;
  let runsToAdd = runDaysNeeded - assignedRuns;

  for (const day of availableDays) {
    if (runsToAdd <= 0) break;
    const slot = schedule.find((s) => s.day === day)!;
    if (slot.type === 'rest') {
      slot.type = 'run';
      slot.runType = 'easy';
      runsToAdd--;
    }
  }

  // Place strength days with constraint enforcement
  let strengthToAdd = strengthDaysNeeded;
  for (const day of availableDays) {
    if (strengthToAdd <= 0) break;
    const slot = schedule.find((s) => s.day === day)!;
    if (slot.type !== 'rest') continue;

    // Determine strength focus
    const nextDayIndex = (WEEKDAY_INDEX[day] + 1) % 7;
    const nextDay = allDays[nextDayIndex];
    const nextSlot = schedule.find((s) => s.day === nextDay);
    const nextIsHardRun = nextSlot?.type === 'run' &&
      (nextSlot.runType === 'long' || nextSlot.runType === 'interval');

    if (nextIsHardRun) {
      // CONSTRAINT: No leg day before long run or intervals
      // Assign upper body or core instead
      slot.type = 'strength';
      slot.strengthFocus = 'upper';
    } else {
      slot.type = 'strength';
      slot.strengthFocus = strengthToAdd % 2 === 0 ? 'lower' : 'full';
    }
    strengthToAdd--;
  }

  return schedule;
}

export function getDefaultLongRunDay(availableDays: WeekDay[]): WeekDay {
  // Prefer weekend days for long run
  const preferred: WeekDay[] = ['sat', 'sun'];
  for (const d of preferred) {
    if (availableDays.includes(d)) return d;
  }
  return availableDays[availableDays.length - 1];
}

export function getDefaultIntervalDay(
  availableDays: WeekDay[],
  longRunDay: WeekDay
): WeekDay | undefined {
  // Prefer midweek, not adjacent to long run day
  const midweek: WeekDay[] = ['tue', 'wed', 'thu'];
  const longIdx = WEEKDAY_INDEX[longRunDay];

  for (const d of midweek) {
    if (!availableDays.includes(d)) continue;
    const idx = WEEKDAY_INDEX[d];
    if (Math.abs(idx - longIdx) > 1) return d;
  }

  // Fallback: any available day that's not the long run day
  for (const d of availableDays) {
    if (d !== longRunDay) return d;
  }

  return undefined;
}
