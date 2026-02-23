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

export default function RaceGoalScreen() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<'yes' | 'no' | null>(null);

  const handleNext = async () => {
    if (!selected) return;
    const existing = await userStorage.getOnboardingAnswers();
    await userStorage.saveOnboardingAnswers({
      ...existing!,
      hasRaceGoal: selected === 'yes',
    });

    if (selected === 'yes') {
      router.push('/onboarding/race-date');
    } else {
      // No race → go to available days then Mode A
      router.push('/onboarding/available-days');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <OnboardingProgress current={2} total={3} />
      <Text style={styles.title}>Training for a race?</Text>
      <Text style={styles.subtitle}>
        We'll build a plan around your race date if you have one
      </Text>

      <View style={styles.options}>
        <OptionSelector
          options={[
            { value: 'yes', label: 'Yes, I have a race', description: 'Build a plan targeting a specific race date' },
            { value: 'no', label: 'No, just general fitness', description: 'Get a balanced hybrid fitness plan' },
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
