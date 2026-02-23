import { getItem, setItem, removeItem } from './asyncStorage';
import { TrainingPlan } from '../types/plan';

const KEYS = {
  plan: 'training_plan',
} as const;

export const planStorage = {
  getPlan: () => getItem<TrainingPlan>(KEYS.plan),
  savePlan: (plan: TrainingPlan) => setItem(KEYS.plan, plan),
  removePlan: () => removeItem(KEYS.plan),

  async markDayCompleted(date: string): Promise<void> {
    const plan = await this.getPlan();
    if (!plan) return;
    const day = plan.days.find((d) => d.date === date);
    if (day) {
      day.completed = true;
      await this.savePlan(plan);
    }
  },
};
