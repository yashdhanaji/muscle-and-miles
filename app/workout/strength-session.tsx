import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { RPESlider } from '../../src/components/ui/RPESlider';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { useTrainingPlan } from '../../src/hooks/useTrainingPlan';
import { useWorkoutLogs } from '../../src/hooks/useWorkoutLogs';
import { useTodaySession } from '../../src/hooks/useTodaySession';
import { generateId } from '../../src/utils/formatters';
import { toISODate } from '../../src/utils/dateUtils';
import { StrengthLog, ExerciseLog } from '../../src/types/workout';
import { StrengthSession, PlannedExercise } from '../../src/types/plan';

export default function StrengthSessionScreen() {
  const insets = useSafeAreaInsets();
  const { plan, markDayCompleted } = useTrainingPlan();
  const { saveStrengthLog } = useWorkoutLogs();
  const { todaySession } = useTodaySession(plan);

  const exercises = useMemo<PlannedExercise[]>(() => {
    if (todaySession?.session.type === 'strength') {
      return (todaySession.session as StrengthSession).exercises;
    }
    return [];
  }, [todaySession]);

  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [rpe, setRpe] = useState(5);
  const [saving, setSaving] = useState(false);

  const toggleExercise = (exerciseId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      return next;
    });
  };

  const progress = exercises.length > 0 ? completed.size / exercises.length : 0;

  const handleSave = async () => {
    if (completed.size === 0) {
      Alert.alert('No exercises completed', 'Complete at least one exercise to log the session.');
      return;
    }

    setSaving(true);
    try {
      const today = toISODate(new Date());
      const exerciseLogs: ExerciseLog[] = exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        name: ex.name,
        completed: completed.has(ex.exerciseId),
      }));

      const log: StrengthLog = {
        id: generateId(),
        date: today,
        planDayDate: today,
        exercises: exerciseLogs,
        rpe,
        completedAt: new Date().toISOString(),
      };

      await saveStrengthLog(log);
      await markDayCompleted(today);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save workout.');
    } finally {
      setSaving(false);
    }
  };

  const focusLabel = todaySession?.session.type === 'strength'
    ? (todaySession.session as StrengthSession).focus
    : 'strength';

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Button title="Cancel" variant="secondary" size="sm" onPress={() => router.back()} />
        <Text style={styles.title}>Strength</Text>
        <View style={{ width: 70 }} />
      </View>

      {/* Focus badge */}
      <View style={styles.focusBadge}>
        <Feather name="zap" size={16} color="#F39C12" />
        <Text style={styles.focusText}>
          {focusLabel.charAt(0).toUpperCase() + focusLabel.slice(1)} Body
        </Text>
      </View>

      {/* Progress */}
      <View style={styles.progressRow}>
        <ProgressBar progress={progress} height={8} color="#F39C12" style={{ flex: 1 }} />
        <Text style={styles.progressText}>
          {completed.size}/{exercises.length}
        </Text>
      </View>

      {/* Exercise list */}
      <View style={styles.exerciseList}>
        {exercises.map((ex) => {
          const isDone = completed.has(ex.exerciseId);
          return (
            <TouchableOpacity
              key={ex.exerciseId}
              style={[styles.exerciseRow, isDone && styles.exerciseDone]}
              onPress={() => toggleExercise(ex.exerciseId)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, isDone && styles.checkboxDone]}>
                {isDone && <Feather name="check" size={14} color={colors.black} />}
              </View>
              <View style={styles.exerciseInfo}>
                <Text style={[styles.exerciseName, isDone && styles.exerciseNameDone]}>
                  {ex.name}
                </Text>
                <Text style={styles.exerciseSets}>
                  {ex.sets} sets × {ex.reps} {typeof ex.reps === 'string' ? '' : 'reps'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* RPE */}
      <View style={styles.rpeSection}>
        <Text style={styles.label}>Effort (RPE)</Text>
        <RPESlider value={rpe} onChange={setRpe} />
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button title="Complete Workout" onPress={handleSave} loading={saving} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  title: { ...typography.title3, color: colors.white },
  focusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  focusText: { ...typography.headline, color: '#F39C12' },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  progressText: { ...typography.footnote, color: colors.textSecondary, width: 40 },
  exerciseList: { gap: spacing.sm, marginBottom: spacing.lg },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  exerciseDone: {
    backgroundColor: colors.accentMuted,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.textTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkboxDone: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  exerciseInfo: { flex: 1 },
  exerciseName: { ...typography.headline, color: colors.textPrimary },
  exerciseNameDone: { textDecorationLine: 'line-through', color: colors.textSecondary },
  exerciseSets: { ...typography.caption1, color: colors.textSecondary, marginTop: 2 },
  rpeSection: { marginBottom: spacing.lg },
  label: { ...typography.subhead, color: colors.textSecondary, marginBottom: spacing.sm },
  bottom: { marginTop: spacing.md },
});
