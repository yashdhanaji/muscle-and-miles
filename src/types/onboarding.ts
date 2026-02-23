export type FitnessProfile = 'new' | 'runner' | 'lifter' | 'both';
export type WeekDay = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface OnboardingAnswers {
  fitnessProfile: FitnessProfile;
  availableDays: WeekDay[];
  hasRaceGoal: boolean;
  raceId?: string;
  raceDate?: string; // ISO date
  customRaceDistance?: number; // km
  currentWeeklyKm?: number;
  pastRaceTime?: string;
  primaryGoal?: 'run-biased' | 'lift-biased' | 'balanced';
}

// Legacy types kept for storage migration
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';
export type RunningHistory = 'never' | 'casual' | 'regular' | 'racer';
export type LiftingHistory = 'never' | 'occasional' | 'regular';

export interface LegacyOnboardingAnswers {
  fitnessLevel: FitnessLevel;
  runningHistory: RunningHistory;
  liftingHistory: LiftingHistory;
  availableDays: WeekDay[];
  hasRaceGoal: boolean;
  raceId?: string;
  raceDate?: string;
  customRaceDistance?: number;
}
