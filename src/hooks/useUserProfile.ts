import { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types/user';
import { OnboardingAnswers } from '../types/onboarding';
import { userStorage } from '../storage/userStorage';

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [onboardingAnswers, setOnboardingAnswers] = useState<OnboardingAnswers | null>(null);
  const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [p, o, h] = await Promise.all([
      userStorage.getProfile(),
      userStorage.getOnboardingAnswers(),
      userStorage.getHasOnboarded(),
    ]);
    setProfile(p);
    setOnboardingAnswers(o);
    setHasOnboarded(h ?? false);
    setLoading(false);
  };

  const saveProfile = useCallback(async (p: UserProfile) => {
    await userStorage.saveProfile(p);
    setProfile(p);
  }, []);

  const saveOnboardingAnswers = useCallback(async (a: OnboardingAnswers) => {
    await userStorage.saveOnboardingAnswers(a);
    setOnboardingAnswers(a);
  }, []);

  const completeOnboarding = useCallback(async () => {
    await userStorage.setHasOnboarded(true);
    setHasOnboarded(true);
  }, []);

  const resetAll = useCallback(async () => {
    await userStorage.clearAll();
    setProfile(null);
    setOnboardingAnswers(null);
    setHasOnboarded(false);
  }, []);

  return {
    profile,
    onboardingAnswers,
    hasOnboarded,
    loading,
    saveProfile,
    saveOnboardingAnswers,
    completeOnboarding,
    resetAll,
    reload: loadData,
  };
}
