import { OnboardingAnswers } from '../types/onboarding';
import { TrainingPlan } from '../types/plan';
import { generateModeAPlan } from './modeA';
import { generateModeBPlan } from './modeB';
import { generateModeCPlan } from './modeC';

/**
 * Orchestrator: routes to Mode A, B, or C based on onboarding answers.
 * Mode A: Hybrid Beginner (no race goal) - 10-week foundation plan
 * Mode B: Race-Goal Runner - dynamic plan back-calculated from race date
 * Mode C: Hybrid Maintainer - rolling 4-week cycle for experienced users
 *
 * Mode F (Post-Race Recovery) is system-triggered, not from onboarding.
 */
export function generatePlan(answers: OnboardingAnswers): TrainingPlan {
  const startDate = new Date();
  // Start plan from next Monday
  const dayOfWeek = startDate.getDay();
  const daysUntilMonday = dayOfWeek === 0 ? 1 : dayOfWeek === 1 ? 0 : 8 - dayOfWeek;
  const planStart = new Date(startDate);
  planStart.setDate(planStart.getDate() + daysUntilMonday);

  // Mode B: has a race goal
  if (answers.hasRaceGoal && answers.raceDate) {
    return generateModeBPlan(answers, planStart);
  }

  // Mode C: fitness profile is 'both' (experienced hybrid user, no race)
  if (answers.fitnessProfile === 'both') {
    return generateModeCPlan(answers, planStart);
  }

  // Mode A: everyone else (new, runner, lifter without race goal)
  return generateModeAPlan(answers, planStart);
}
