import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../src/theme/colors';
import { typography } from '../src/theme/typography';
import { spacing } from '../src/theme/spacing';
import { ProgressBar } from '../src/components/ui/ProgressBar';
import { userStorage } from '../src/storage/userStorage';
import { planStorage } from '../src/storage/planStorage';
import { generatePlan } from '../src/engine/planGenerator';

const MESSAGES = [
  'Analyzing your fitness profile...',
  'Building your weekly schedule...',
  'Balancing running and strength...',
  'Optimizing recovery days...',
  'Finalizing your plan...',
];

export default function PlanGeneratingScreen() {
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const generate = async () => {
      // Animate progress
      const interval = setInterval(() => {
        setProgress((p) => {
          const next = Math.min(p + 0.04, 0.9);
          setMessageIndex(Math.min(Math.floor(next * MESSAGES.length), MESSAGES.length - 1));
          return next;
        });
      }, 100);

      try {
        const answers = await userStorage.getOnboardingAnswers();
        if (!answers) {
          router.replace('/onboarding');
          return;
        }

        const plan = generatePlan(answers);
        await planStorage.savePlan(plan);
        await userStorage.setHasOnboarded(true);

        if (cancelled) return;

        setProgress(1);
        setMessageIndex(MESSAGES.length - 1);

        // Brief pause to show completion
        setTimeout(() => {
          if (!cancelled) {
            router.replace('/(tabs)');
          }
        }, 500);
      } catch (error) {
        console.error('Plan generation error:', error);
      } finally {
        clearInterval(interval);
      }
    };

    generate();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <Text style={styles.emoji}>⚡</Text>
        <Text style={styles.title}>Building Your Plan</Text>
        <Text style={styles.message}>{MESSAGES[messageIndex]}</Text>

        <View style={styles.progressContainer}>
          <ProgressBar progress={progress} height={8} />
          <Text style={styles.percent}>{Math.round(progress * 100)}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  content: {
    alignItems: 'center',
  },
  emoji: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  title: {
    ...typography.title1,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  progressContainer: {
    width: '100%',
    gap: spacing.sm,
  },
  percent: {
    ...typography.footnote,
    color: colors.textTertiary,
    textAlign: 'center',
  },
});
