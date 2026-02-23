import { useState, useEffect, useCallback } from 'react';
import { RunLog, StrengthLog } from '../types/workout';
import { workoutStorage } from '../storage/workoutStorage';

export function useWorkoutLogs() {
  const [runLogs, setRunLogs] = useState<RunLog[]>([]);
  const [strengthLogs, setStrengthLogs] = useState<StrengthLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    const [runs, strengths] = await Promise.all([
      workoutStorage.getRunLogs(),
      workoutStorage.getStrengthLogs(),
    ]);
    setRunLogs(runs);
    setStrengthLogs(strengths);
    setLoading(false);
  };

  const saveRunLog = useCallback(async (log: RunLog) => {
    await workoutStorage.saveRunLog(log);
    await loadLogs();
  }, []);

  const saveStrengthLog = useCallback(async (log: StrengthLog) => {
    await workoutStorage.saveStrengthLog(log);
    await loadLogs();
  }, []);

  const totalRunKm = runLogs.reduce((sum, l) => sum + l.distanceKm, 0);
  const totalRunCount = runLogs.length;
  const totalStrengthCount = strengthLogs.length;

  return {
    runLogs,
    strengthLogs,
    loading,
    saveRunLog,
    saveStrengthLog,
    totalRunKm,
    totalRunCount,
    totalStrengthCount,
    reload: loadLogs,
  };
}
