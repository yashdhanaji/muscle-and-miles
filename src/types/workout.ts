export interface RunLog {
  id: string;
  date: string; // ISO date
  planDayDate: string; // links to PlanDay
  distanceKm: number;
  durationMin: number;
  rpe: number; // 1-10
  notes?: string;
  completedAt: string; // ISO datetime
  stravaActivityId?: number;
  source?: 'manual' | 'strava';
  avgPaceMinKm?: number;
}

export interface StrengthLog {
  id: string;
  date: string;
  planDayDate: string;
  exercises: ExerciseLog[];
  rpe: number;
  notes?: string;
  completedAt: string;
}

export interface ExerciseLog {
  exerciseId: string;
  name: string;
  completed: boolean;
  sets?: SetLog[];
}

export interface SetLog {
  reps: number;
  weightKg?: number;
}

export type WorkoutLog = RunLog | StrengthLog;
