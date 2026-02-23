import { useState, useEffect, useCallback } from 'react';
import { TrainingPlan } from '../types/plan';
import { planStorage } from '../storage/planStorage';

export function useTrainingPlan() {
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlan();
  }, []);

  const loadPlan = async () => {
    const p = await planStorage.getPlan();
    setPlan(p);
    setLoading(false);
  };

  const savePlan = useCallback(async (p: TrainingPlan) => {
    await planStorage.savePlan(p);
    setPlan(p);
  }, []);

  const markDayCompleted = useCallback(async (date: string) => {
    await planStorage.markDayCompleted(date);
    await loadPlan();
  }, []);

  const removePlan = useCallback(async () => {
    await planStorage.removePlan();
    setPlan(null);
  }, []);

  return { plan, loading, savePlan, markDayCompleted, removePlan, reload: loadPlan };
}
