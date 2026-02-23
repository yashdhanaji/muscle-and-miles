import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { RPESlider } from '../../src/components/ui/RPESlider';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { useTrainingPlan } from '../../src/hooks/useTrainingPlan';
import { useWorkoutLogs } from '../../src/hooks/useWorkoutLogs';
import { useTodaySession } from '../../src/hooks/useTodaySession';
import { generateId } from '../../src/utils/formatters';
import { toISODate } from '../../src/utils/dateUtils';
import { RunLog } from '../../src/types/workout';

export default function RunLogScreen() {
  const insets = useSafeAreaInsets();
  const { plan, markDayCompleted } = useTrainingPlan();
  const { saveRunLog } = useWorkoutLogs();
  const { todaySession } = useTodaySession(plan);

  const [distance, setDistance] = useState(
    todaySession?.session.type === 'run' && todaySession.session.distanceKm
      ? todaySession.session.distanceKm.toString()
      : ''
  );
  const [duration, setDuration] = useState(
    todaySession?.session.type === 'run' && todaySession.session.durationMin
      ? todaySession.session.durationMin.toString()
      : ''
  );
  const [rpe, setRpe] = useState(5);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const km = parseFloat(distance);
    const min = parseFloat(duration);

    if (isNaN(km) || km <= 0) {
      Alert.alert('Invalid distance', 'Please enter a valid distance.');
      return;
    }
    if (isNaN(min) || min <= 0) {
      Alert.alert('Invalid duration', 'Please enter a valid duration.');
      return;
    }

    setSaving(true);
    try {
      const today = toISODate(new Date());
      const log: RunLog = {
        id: generateId(),
        date: today,
        planDayDate: today,
        distanceKm: km,
        durationMin: min,
        rpe,
        notes: notes.trim() || undefined,
        completedAt: new Date().toISOString(),
      };

      await saveRunLog(log);
      await markDayCompleted(today);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (error) {
      Alert.alert('Error', 'Failed to save run log.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Button title="Cancel" variant="secondary" size="sm" onPress={() => router.back()} />
        <Text style={styles.title}>Log Run</Text>
        <View style={{ width: 70 }} />
      </View>

      {todaySession?.session.type === 'run' && (
        <Card style={styles.planCard}>
          <Text style={styles.planLabel}>Planned</Text>
          <Text style={styles.planDescription}>
            {todaySession.session.description}
          </Text>
        </Card>
      )}

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Distance (km)</Text>
        <TextInput
          style={styles.input}
          value={distance}
          onChangeText={setDistance}
          keyboardType="decimal-pad"
          placeholder="0.0"
          placeholderTextColor={colors.textTertiary}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Duration (minutes)</Text>
        <TextInput
          style={styles.input}
          value={duration}
          onChangeText={setDuration}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.textTertiary}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Effort (RPE)</Text>
        <RPESlider value={rpe} onChange={setRpe} />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder="How did it feel?"
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button title="Save Run" onPress={handleSave} loading={saving} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  title: { ...typography.title3, color: colors.white },
  planCard: { marginBottom: spacing.lg },
  planLabel: { ...typography.caption1, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },
  planDescription: { ...typography.body, color: colors.textPrimary, marginTop: 4 },
  inputGroup: { marginBottom: spacing.lg },
  label: { ...typography.subhead, color: colors.textSecondary, marginBottom: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...typography.body,
    color: colors.white,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  bottom: { marginTop: spacing.md },
});
