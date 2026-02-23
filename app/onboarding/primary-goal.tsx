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
import { userStorage } from '../../src/storage/userStorage';

type PrimaryGoal = 'run-biased' | 'lift-biased' | 'balanced';

export default function PrimaryGoalScreen() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<PrimaryGoal | null>(null);

  const handleNext = async () => {
    if (!selected) return;
    const existing = await userStorage.getOnboardingAnswers();
    await userStorage.saveOnboardingAnswers({ ...existing!, primaryGoal: selected });
    router.push('/onboarding/available-days');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <OnboardingProgress current={2} total={3} />
      <Text style={styles.title}>What's your primary goal?</Text>
      <Text style={styles.subtitle}>This shapes the balance of your hybrid plan</Text>

      <View style={styles.options}>
        <OptionSelector
          options={[
            { value: 'run-biased' as PrimaryGoal, label: 'More running', description: '4 runs + 2 strength sessions per week' },
            { value: 'lift-biased' as PrimaryGoal, label: 'More strength', description: '2-3 runs + 3 strength sessions per week' },
            { value: 'balanced' as PrimaryGoal, label: 'Balanced', description: '3 runs + 3 strength sessions per week' },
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
