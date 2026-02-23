import { useMemo } from 'react';
import { TrainingPlan, PlanDay } from '../types/plan';
import { toISODate } from '../utils/dateUtils';

export function useTodaySession(plan: TrainingPlan | null) {
  const today = toISODate(new Date());

  const todaySession = useMemo<PlanDay | null>(() => {
    if (!plan) return null;
    return plan.days.find((d) => d.date === today) ?? null;
  }, [plan, today]);

  const upcomingSessions = useMemo<PlanDay[]>(() => {
    if (!plan) return [];
    return plan.days
      .filter((d) => d.date > today && d.session.type !== 'rest')
      .slice(0, 3);
  }, [plan, today]);

  const currentWeek = useMemo(() => {
    if (!plan) return 1;
    const todayDay = plan.days.find((d) => d.date === today);
    return todayDay?.weekNumber ?? plan.currentWeek;
  }, [plan, today]);

  return { todaySession, upcomingSessions, currentWeek };
}
