import { getItem, setItem, removeItem } from './asyncStorage';
import { UserProfile } from '../types/user';
import { OnboardingAnswers, LegacyOnboardingAnswers, FitnessProfile } from '../types/onboarding';

const KEYS = {
  profile: 'user_profile',
  onboarding: 'onboarding_answers',
  onboarded: 'has_onboarded',
} as const;

/**
 * Migrate legacy onboarding answers (v1 with fitnessLevel/runningHistory/liftingHistory)
 * to v2 format (with fitnessProfile).
 */
function migrateLegacyAnswers(data: any): OnboardingAnswers {
  // Already in new format
  if (data.fitnessProfile) return data as OnboardingAnswers;

  // Legacy format detected — derive fitnessProfile from old fields
  const legacy = data as LegacyOnboardingAnswers;
  let fitnessProfile: FitnessProfile;

  const hasRunning = legacy.runningHistory === 'regular' || legacy.runningHistory === 'racer';
  const hasLifting = legacy.liftingHistory === 'regular';

  if (hasRunning && hasLifting) {
    fitnessProfile = 'both';
  } else if (hasRunning) {
    fitnessProfile = 'runner';
  } else if (hasLifting) {
    fitnessProfile = 'lifter';
  } else {
    fitnessProfile = 'new';
  }

  return {
    fitnessProfile,
    availableDays: legacy.availableDays,
    hasRaceGoal: legacy.hasRaceGoal,
    raceId: legacy.raceId,
    raceDate: legacy.raceDate,
    customRaceDistance: legacy.customRaceDistance,
  };
}

export const userStorage = {
  getProfile: () => getItem<UserProfile>(KEYS.profile),
  saveProfile: (profile: UserProfile) => setItem(KEYS.profile, profile),
  removeProfile: () => removeItem(KEYS.profile),

  getOnboardingAnswers: async (): Promise<OnboardingAnswers | null> => {
    const data = await getItem<any>(KEYS.onboarding);
    if (!data) return null;
    return migrateLegacyAnswers(data);
  },
  saveOnboardingAnswers: (answers: OnboardingAnswers) => setItem(KEYS.onboarding, answers),

  getHasOnboarded: () => getItem<boolean>(KEYS.onboarded),
  setHasOnboarded: (value: boolean) => setItem(KEYS.onboarded, value),

  clearAll: async () => {
    await removeItem(KEYS.profile);
    await removeItem(KEYS.onboarding);
    await removeItem(KEYS.onboarded);
  },
};
