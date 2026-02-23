import { PlannedExercise, StrengthFocus } from '../types/plan';
import { exercises } from '../data/exerciseLibrary';

function pickExercises(category: string, count: number): typeof exercises {
  const pool = exercises.filter((e) => e.category === category);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function generateStrengthExercises(
  focus: StrengthFocus,
  weekNumber: number,
  level: 'beginner' | 'intermediate' | 'advanced' = 'beginner'
): PlannedExercise[] {
  const baseSets = level === 'beginner' ? 2 : level === 'intermediate' ? 3 : 4;
  const baseReps = level === 'beginner' ? 10 : 12;
  // Progress sets over weeks
  const sets = Math.min(baseSets + Math.floor(weekNumber / 4), 4);

  let selected: typeof exercises = [];

  switch (focus) {
    case 'lower':
      selected = pickExercises('lower', 5);
      break;
    case 'upper':
      selected = pickExercises('upper', 4);
      selected.push(...pickExercises('core', 2));
      break;
    case 'core':
      selected = pickExercises('core', 5);
      break;
    case 'full':
      selected = [
        ...pickExercises('lower', 2),
        ...pickExercises('upper', 2),
        ...pickExercises('core', 2),
      ];
      break;
  }

  return selected.map((ex) => ({
    exerciseId: ex.id,
    name: ex.name,
    sets,
    reps: ex.category === 'core' && ['plank', 'side-plank', 'wall-sit'].includes(ex.id)
      ? '30s'
      : baseReps,
    notes: ex.description,
  }));
}
