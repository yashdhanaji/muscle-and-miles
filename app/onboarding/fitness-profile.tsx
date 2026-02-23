import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import { Button } from '../../src/components/ui/Button';
import { OnboardingProgress } from '../../src/components/onboarding/OnboardingProgress';
import { OptionSelector } from '../../src/components/onboarding/OptionSelector';
import { FitnessProfile } from '../../src/types/onboarding';
import { userStorage } from '../../src/storage/userStorage';

export default function FitnessProfileScreen() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<FitnessProfile | null>(null);

  const handleNext = async () => {
    if (!selected) return;
    await userStorage.saveOnboardingAnswers({
      fitnessProfile: selected,
      availableDays: [],
      hasRaceGoal: false,
    });

    if (selected === 'both') {
      // Both → skip race question, go to primary goal then available days
      router.push('/onboarding/primary-goal');
    } else {
      router.push('/onboarding/race-goal');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <OnboardingProgress current={1} total={selected === 'both' ? 3 : 3} />
      <Text style={styles.title}>What describes you best?</Text>
      <Text style={styles.subtitle}>This helps us pick the right plan for you</Text>

      <View style={styles.options}>
        <OptionSelector
          options={[
            { value: 'new' as FitnessProfile, label: 'New to fitness', description: 'Just getting started or returning after a long break' },
            { value: 'runner' as FitnessProfile, label: 'Runner', description: 'I run regularly but want to add strength' },
            { value: 'lifter' as FitnessProfile, label: 'Lifter', description: 'I do strength training but want to start running' },
            { value: 'both' as FitnessProfile, label: 'Both', description: 'I already run and do strength training' },
          ]}
          selected={selected}
          onSelect={setSelected}
        />
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button title="Next" onPress={handleNext} disabled={!selected} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  title: { ...typography.title1, color: colors.white, marginTop: spacing.lg },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg },
  options: { flex: 1 },
  bottom: { justifyContent: 'flex-end' },
});
