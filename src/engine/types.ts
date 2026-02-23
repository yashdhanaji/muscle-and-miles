import { OnboardingAnswers, WeekDay } from '../types/onboarding';
import { TrainingPlan } from '../types/plan';

export interface PlanGeneratorInput {
  answers: OnboardingAnswers;
  startDate: Date;
}

export interface WeekTemplate {
  weekNumber: number;
  phase: 'foundation' | 'base' | 'build' | 'peak' | 'taper' | 'recovery' | 'deload' | 'volume' | 'intensity';
  sessions: DayAssignment[];
}

export interface DayAssignment {
  dayOfWeek: WeekDay;
  sessionType: 'run' | 'strength' | 'rest' | 'cross-train';
  details: SessionDetails;
}

export interface SessionDetails {
  runType?: 'easy' | 'long' | 'interval' | 'tempo' | 'recovery' | 'walk-run' | 'race';
  strengthFocus?: 'upper' | 'lower' | 'full' | 'core';
  distanceKm?: number;
  durationMin?: number;
  description: string;
}

export const WEEKDAY_INDEX: Record<WeekDay, number> = {
  mon: 0,
  tue: 1,
  wed: 2,
  thu: 3,
  fri: 4,
  sat: 5,
  sun: 6,
};
