import { getItem, setItem } from './asyncStorage';
import { RunLog, StrengthLog, WorkoutLog } from '../types/workout';

const KEYS = {
  runLogs: 'run_logs',
  strengthLogs: 'strength_logs',
} as const;

export const workoutStorage = {
  async getRunLogs(): Promise<RunLog[]> {
    return (await getItem<RunLog[]>(KEYS.runLogs)) ?? [];
  },

  async saveRunLog(log: RunLog): Promise<void> {
    const logs = await this.getRunLogs();
    logs.push(log);
    await setItem(KEYS.runLogs, logs);
  },

  async getStrengthLogs(): Promise<StrengthLog[]> {
    return (await getItem<StrengthLog[]>(KEYS.strengthLogs)) ?? [];
  },

  async saveStrengthLog(log: StrengthLog): Promise<void> {
    const logs = await this.getStrengthLogs();
    logs.push(log);
    await setItem(KEYS.strengthLogs, logs);
  },

  async hasStravaActivity(stravaId: number): Promise<boolean> {
    const logs = await this.getRunLogs();
    return logs.some((l) => l.stravaActivityId === stravaId);
  },

  async getAllLogs(): Promise<WorkoutLog[]> {
    const [runs, strengths] = await Promise.all([
      this.getRunLogs(),
      this.getStrengthLogs(),
    ]);
    return [...runs, ...strengths].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  },
};
