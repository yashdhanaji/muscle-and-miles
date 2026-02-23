import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import { Button } from '../../src/components/ui/Button';
import { Chip } from '../../src/components/ui/Chip';
import { OnboardingProgress } from '../../src/components/onboarding/OnboardingProgress';
import { WeekDay } from '../../src/types/onboarding';
import { userStorage } from '../../src/storage/userStorage';

const DAYS: { value: WeekDay; label: string }[] = [
  { value: 'mon', label: 'Mon' },
  { value: 'tue', label: 'Tue' },
  { value: 'wed', label: 'Wed' },
  { value: 'thu', label: 'Thu' },
  { value: 'fri', label: 'Fri' },
  { value: 'sat', label: 'Sat' },
  { value: 'sun', label: 'Sun' },
];

export default function AvailableDaysScreen() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<WeekDay[]>([]);
  const [totalSteps, setTotalSteps] = useState(3);
  const [currentStep, setCurrentStep] = useState(3);

  useEffect(() => {
    // Determine progress indicator based on onboarding path
    (async () => {
      const answers = await userStorage.getOnboardingAnswers();
      if (answers?.hasRaceGoal) {
        // Mode B path: Q1, Q2, Q3, Q4, Q5, Q6
        setTotalSteps(6);
        setCurrentStep(6);
      } else if (answers?.fitnessProfile === 'both') {
        // Mode C path: Q1, primary-goal, Q6
        setTotalSteps(3);
        setCurrentStep(3);
      } else {
        // Mode A path: Q1, Q2, Q6
        setTotalSteps(3);
        setCurrentStep(3);
      }
    })();
  }, []);

  const toggleDay = (day: WeekDay) => {
    setSelected((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleNext = async () => {
    if (selected.length < 3) return;
    const existing = await userStorage.getOnboardingAnswers();
    await userStorage.saveOnboardingAnswers({ ...existing!, availableDays: selected });
    router.replace('/plan-generating');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <OnboardingProgress current={currentStep} total={totalSteps} />
      <Text style={styles.title}>Which days can you train?</Text>
      <Text style={styles.subtitle}>Select at least 3 days per week</Text>

      <View style={styles.daysGrid}>
        {DAYS.map((day) => (
          <Chip
            key={day.value}
            label={day.label}
            selected={selected.includes(day.value)}
            onPress={() => toggleDay(day.value)}
            style={styles.dayChip}
          />
        ))}
      </View>

      <Text style={styles.count}>
        {selected.length} day{selected.length !== 1 ? 's' : ''} selected
      </Text>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button title="Build My Plan" onPress={handleNext} disabled={selected.length < 3} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  title: { ...typography.title1, color: colors.white, marginTop: spacing.lg },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  dayChip: {
    minWidth: 64,
    alignItems: 'center',
  },
  count: {
    ...typography.subhead,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  bottom: { flex: 1, justifyContent: 'flex-end' },
});
