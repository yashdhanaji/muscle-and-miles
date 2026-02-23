export interface Exercise {
  id: string;
  name: string;
  category: 'upper' | 'lower' | 'core' | 'full';
  equipment: 'bodyweight' | 'dumbbell' | 'barbell' | 'band';
  description: string;
}

export const exercises: Exercise[] = [
  // Lower body
  { id: 'squat', name: 'Bodyweight Squat', category: 'lower', equipment: 'bodyweight', description: 'Stand with feet shoulder-width apart, lower hips back and down.' },
  { id: 'lunge', name: 'Walking Lunge', category: 'lower', equipment: 'bodyweight', description: 'Step forward into a lunge, alternate legs.' },
  { id: 'glute-bridge', name: 'Glute Bridge', category: 'lower', equipment: 'bodyweight', description: 'Lie on back, push hips up squeezing glutes.' },
  { id: 'calf-raise', name: 'Calf Raise', category: 'lower', equipment: 'bodyweight', description: 'Rise up on toes, hold briefly, lower slowly.' },
  { id: 'step-up', name: 'Step Up', category: 'lower', equipment: 'bodyweight', description: 'Step onto a raised surface, drive through lead leg.' },
  { id: 'wall-sit', name: 'Wall Sit', category: 'lower', equipment: 'bodyweight', description: 'Lean against wall with knees at 90 degrees. Hold.' },
  { id: 'single-leg-deadlift', name: 'Single Leg Deadlift', category: 'lower', equipment: 'bodyweight', description: 'Hinge at hips on one leg, extend other leg back.' },
  { id: 'sumo-squat', name: 'Sumo Squat', category: 'lower', equipment: 'bodyweight', description: 'Wide stance squat with toes pointed outward.' },

  // Upper body
  { id: 'pushup', name: 'Push Up', category: 'upper', equipment: 'bodyweight', description: 'Standard push up from toes or knees.' },
  { id: 'pike-pushup', name: 'Pike Push Up', category: 'upper', equipment: 'bodyweight', description: 'Push up in downward dog position for shoulders.' },
  { id: 'diamond-pushup', name: 'Diamond Push Up', category: 'upper', equipment: 'bodyweight', description: 'Hands together under chest for tricep focus.' },
  { id: 'tricep-dip', name: 'Tricep Dip', category: 'upper', equipment: 'bodyweight', description: 'Using a chair or bench, lower and raise body with arms.' },
  { id: 'superman', name: 'Superman', category: 'upper', equipment: 'bodyweight', description: 'Lie face down, lift arms and legs off ground.' },
  { id: 'inverted-row', name: 'Inverted Row', category: 'upper', equipment: 'bodyweight', description: 'Row body up to a bar or table edge.' },

  // Core
  { id: 'plank', name: 'Plank', category: 'core', equipment: 'bodyweight', description: 'Hold body straight in push up position on forearms.' },
  { id: 'side-plank', name: 'Side Plank', category: 'core', equipment: 'bodyweight', description: 'Hold body sideways on one forearm.' },
  { id: 'dead-bug', name: 'Dead Bug', category: 'core', equipment: 'bodyweight', description: 'Lie on back, alternate extending opposite arm and leg.' },
  { id: 'bird-dog', name: 'Bird Dog', category: 'core', equipment: 'bodyweight', description: 'On all fours, extend opposite arm and leg.' },
  { id: 'mountain-climber', name: 'Mountain Climber', category: 'core', equipment: 'bodyweight', description: 'In push up position, alternate driving knees to chest.' },
  { id: 'russian-twist', name: 'Russian Twist', category: 'core', equipment: 'bodyweight', description: 'Seated, lean back slightly, rotate torso side to side.' },
  { id: 'bicycle-crunch', name: 'Bicycle Crunch', category: 'core', equipment: 'bodyweight', description: 'Lie on back, alternate elbow to opposite knee.' },
  { id: 'leg-raise', name: 'Leg Raise', category: 'core', equipment: 'bodyweight', description: 'Lie on back, raise straight legs to 90 degrees.' },

  // Full body
  { id: 'burpee', name: 'Burpee', category: 'full', equipment: 'bodyweight', description: 'Squat down, jump feet back, push up, jump up.' },
  { id: 'squat-jump', name: 'Squat Jump', category: 'full', equipment: 'bodyweight', description: 'Squat down, explode up into a jump.' },
  { id: 'inchworm', name: 'Inchworm', category: 'full', equipment: 'bodyweight', description: 'Bend forward, walk hands out to plank, walk back.' },
  { id: 'bear-crawl', name: 'Bear Crawl', category: 'full', equipment: 'bodyweight', description: 'On all fours, crawl forward keeping knees off ground.' },
];

export function getExercisesByCategory(category: Exercise['category']): Exercise[] {
  return exercises.filter((e) => e.category === category);
}
