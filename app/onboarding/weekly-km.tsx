import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { Button } from '../../src/components/ui/Button';
import { OnboardingProgress } from '../../src/components/onboarding/OnboardingProgress';
import { userStorage } from '../../src/storage/userStorage';

export default function WeeklyKmScreen() {
  const insets = useSafeAreaInsets();
  const [km, setKm] = useState('');

  const numericKm = parseFloat(km);
  const isValid = !isNaN(numericKm) && numericKm > 0 && numericKm <= 200;

  const handleNext = async () => {
    if (!isValid) return;
    const existing = await userStorage.getOnboardingAnswers();
    await userStorage.saveOnboardingAnswers({ ...existing!, currentWeeklyKm: numericKm });
    router.push('/onboarding/past-race-time');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <OnboardingProgress current={4} total={6} />
      <Text style={styles.title}>How many km do you run per week?</Text>
      <Text style={styles.subtitle}>Your current average weekly running volume</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={km}
          onChangeText={setKm}
          placeholder="e.g. 25"
          placeholderTextColor={colors.textTertiary}
          keyboardType="numeric"
          returnKeyType="done"
        />
        <Text style={styles.unit}>km / week</Text>
      </View>

      {km.length > 0 && !isValid && (
        <Text style={styles.error}>Enter a value between 1 and 200 km</Text>
      )}

      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button title="Next" onPress={handleNext} disabled={!isValid} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  title: { ...typography.title1, color: colors.white, marginTop: spacing.lg },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.xl },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  input: {
    ...typography.title1,
    color: colors.white,
    backgroundColor: colors.elevated,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minWidth: 120,
    textAlign: 'center',
  },
  unit: {
    ...typography.body,
    color: colors.textSecondary,
  },
  error: {
    ...typography.footnote,
    color: colors.error,
    marginTop: spacing.sm,
  },
  bottom: { flex: 1, justifyContent: 'flex-end' },
});
