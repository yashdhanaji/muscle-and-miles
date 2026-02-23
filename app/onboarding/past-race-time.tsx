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

export default function PastRaceTimeScreen() {
  const insets = useSafeAreaInsets();
  const [raceTime, setRaceTime] = useState('');

  const handleNext = async () => {
    const existing = await userStorage.getOnboardingAnswers();
    if (raceTime.trim()) {
      await userStorage.saveOnboardingAnswers({ ...existing!, pastRaceTime: raceTime.trim() });
    }
    router.push('/onboarding/available-days');
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <OnboardingProgress current={5} total={6} />
      <Text style={styles.title}>Most recent race time?</Text>
      <Text style={styles.subtitle}>
        This helps us estimate your pace zones. Skip if you're not sure.
      </Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={raceTime}
          onChangeText={setRaceTime}
          placeholder="e.g. 2:15:00 (half marathon)"
          placeholderTextColor={colors.textTertiary}
          returnKeyType="done"
        />
      </View>

      <Text style={styles.hint}>
        Format: H:MM:SS or MM:SS — include the race distance if you like
      </Text>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button
          title={raceTime.trim() ? 'Next' : 'Skip'}
          onPress={handleNext}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.lg },
  title: { ...typography.title1, color: colors.white, marginTop: spacing.lg },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.xl },
  inputContainer: {
    marginBottom: spacing.sm,
  },
  input: {
    ...typography.body,
    color: colors.white,
    backgroundColor: colors.elevated,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  hint: {
    ...typography.footnote,
    color: colors.textTertiary,
  },
  bottom: { flex: 1, justifyContent: 'flex-end' },
});
