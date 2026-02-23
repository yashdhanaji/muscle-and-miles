import { useMemo } from 'react';
import { TrainingPlan } from '../types/plan';
import { toISODate, addDays } from '../utils/dateUtils';

export function useStreak(plan: TrainingPlan | null) {
  return useMemo(() => {
    if (!plan) return { currentStreak: 0, longestStreak: 0 };

    const today = toISODate(new Date());
    const activeDays = plan.days
      .filter((d) => d.session.type !== 'rest' && d.date <= today)
      .sort((a, b) => b.date.localeCompare(a.date)); // newest first

    // Current streak: count consecutive completed days from today backwards
    let currentStreak = 0;
    for (const day of activeDays) {
      if (day.completed) {
        currentStreak++;
      } else {
        break;
      }
    }

    // Longest streak
    let longestStreak = 0;
    let streak = 0;
    const chronological = [...activeDays].reverse();
    for (const day of chronological) {
      if (day.completed) {
        streak++;
        longestStreak = Math.max(longestStreak, streak);
      } else {
        streak = 0;
      }
    }

    return { currentStreak, longestStreak };
  }, [plan]);
}
