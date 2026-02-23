export type PlanMode = 'A' | 'B' | 'C' | 'F';
export type SessionType = 'run' | 'strength' | 'rest' | 'cross-train';
export type RunType = 'easy' | 'long' | 'interval' | 'tempo' | 'recovery' | 'walk-run' | 'race';
export type StrengthFocus = 'upper' | 'lower' | 'full' | 'core';
export type PlanPhase = 'base' | 'build' | 'peak' | 'taper' | 'foundation' | 'recovery' | 'deload' | 'volume' | 'intensity';

export interface RunSession {
  type: 'run';
  runType: RunType;
  distanceKm?: number;
  durationMin?: number;
  description: string;
  intervals?: IntervalBlock[];
}

export interface IntervalBlock {
  repeatCount: number;
  workDurationSec: number;
  restDurationSec: number;
  intensity: string; // e.g., "5K pace", "comfortable"
}

export interface StrengthSession {
  type: 'strength';
  focus: StrengthFocus;
  exercises: PlannedExercise[];
  durationMin: number;
}

export interface PlannedExercise {
  exerciseId: string;
  name: string;
  sets: number;
  reps: number | string; // number or "30s" for timed
  notes?: string;
}

export interface RestSession {
  type: 'rest';
  description: string;
}

export type DaySession = RunSession | StrengthSession | RestSession;

export interface PlanDay {
  date: string; // ISO date
  weekNumber: number;
  dayOfWeek: number; // 0=Mon, 6=Sun
  session: DaySession;
  completed: boolean;
  phase: PlanPhase;
}

export interface TrainingPlan {
  id: string;
  mode: PlanMode;
  createdAt: string;
  startDate: string;
  endDate: string;
  totalWeeks: number;
  raceId?: string;
  raceDate?: string;
  raceDistanceKm?: number;
  days: PlanDay[];
  currentWeek: number;
  subMode?: 'C1' | 'C2' | 'C3';
  repeating?: boolean; // For Mode C - indicates plan repeats every 4 weeks
}
