import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions, RefreshControl } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import { useTrainingPlan } from '../../src/hooks/useTrainingPlan';
import { useWorkoutLogs } from '../../src/hooks/useWorkoutLogs';
import { useStreak } from '../../src/hooks/useStreak';
import { useStrava } from '../../src/hooks/useStrava';
import { formatDistance } from '../../src/utils/formatters';

const screenWidth = Dimensions.get('window').width;

export default function ProgressScreen() {
  const { plan } = useTrainingPlan();
  const { totalRunKm, totalRunCount, totalStrengthCount, runLogs } = useWorkoutLogs();
  const { currentStreak, longestStreak } = useStreak(plan);
  const { isConnected, syncing, syncActivities } = useStrava();

  const onRefresh = useCallback(async () => {
    if (isConnected) {
      await syncActivities();
    }
  }, [isConnected, syncActivities]);

  // Calculate plan completion
  const totalSessions = plan?.days.filter((d) => d.session.type !== 'rest').length ?? 0;
  const completedSessions = plan?.days.filter((d) => d.completed).length ?? 0;
  const completionRate = totalSessions > 0 ? completedSessions / totalSessions : 0;

  // Current phase
  const today = new Date().toISOString().split('T')[0];
  const currentDay = plan?.days.find((d) => d.date === today);
  const currentPhase = currentDay?.phase ?? plan?.days[0]?.phase ?? 'foundation';

  // Weekly km from logs (last 4 weeks for bar chart)
  const weeklyKms = React.useMemo(() => {
    const weeks: number[] = [0, 0, 0, 0];
    const now = Date.now();
    for (const log of runLogs) {
      const daysAgo = Math.floor((now - new Date(log.completedAt).getTime()) / (1000 * 60 * 60 * 24));
      const weekIndex = Math.floor(daysAgo / 7);
      if (weekIndex < 4) {
        weeks[3 - weekIndex] += log.distanceKm;
      }
    }
    return weeks;
  }, [runLogs]);

  const maxWeeklyKm = Math.max(...weeklyKms, 1);

  return (
    <ScreenContainer
      refreshControl={
        <RefreshControl
          refreshing={syncing}
          onRefresh={onRefresh}
          tintColor={colors.accent}
          colors={[colors.accent]}
        />
      }
    >
      <Text style={styles.title}>Progress</Text>

      {/* Phase indicator */}
      <Card style={styles.phaseCard}>
        <Text style={styles.phaseLabel}>Current Phase</Text>
        <Text style={styles.phaseName}>
          {currentPhase.charAt(0).toUpperCase() + currentPhase.slice(1)}
        </Text>
        <ProgressBar progress={completionRate} style={{ marginTop: spacing.sm }} />
        <Text style={styles.phaseProgress}>
          {completedSessions} of {totalSessions} sessions completed ({Math.round(completionRate * 100)}%)
        </Text>
      </Card>

      {/* Stats grid */}
      <View style={styles.statsGrid}>
        <Card style={styles.statCard}>
          <Feather name="activity" size={20} color="#5DADE2" />
          <Text style={styles.statValue}>{formatDistance(totalRunKm)}</Text>
          <Text style={styles.statLabel}>Total Distance</Text>
        </Card>
        <Card style={styles.statCard}>
          <Feather name="zap" size={20} color="#F39C12" />
          <Text style={styles.statValue}>{totalStrengthCount}</Text>
          <Text style={styles.statLabel}>Strength Sessions</Text>
        </Card>
        <Card style={styles.statCard}>
          <Feather name="target" size={20} color={colors.accent} />
          <Text style={styles.statValue}>{totalRunCount}</Text>
          <Text style={styles.statLabel}>Runs Completed</Text>
        </Card>
        <Card style={styles.statCard}>
          <Feather name="award" size={20} color="#E74C3C" />
          <Text style={styles.statValue}>{longestStreak}</Text>
          <Text style={styles.statLabel}>Longest Streak</Text>
        </Card>
      </View>

      {/* Streak */}
      <Card style={styles.streakCard}>
        <View style={styles.streakRow}>
          <Text style={styles.streakEmoji}>🔥</Text>
          <View>
            <Text style={styles.streakValue}>{currentStreak} day streak</Text>
            <Text style={styles.streakSub}>Keep it going!</Text>
          </View>
        </View>
      </Card>

      {/* Weekly km bar chart */}
      <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>Weekly Distance</Text>
      <Card>
        <View style={styles.barChart}>
          {weeklyKms.map((km, i) => (
            <View key={i} style={styles.barColumn}>
              <Text style={styles.barValue}>{km.toFixed(1)}</Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    { height: `${(km / maxWeeklyKm) * 100}%` },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>W{i === 3 ? 'Now' : `-${3 - i}`}</Text>
            </View>
          ))}
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.largeTitle, color: colors.white, marginTop: spacing.sm, marginBottom: spacing.lg },
  phaseCard: { marginBottom: spacing.md },
  phaseLabel: { ...typography.caption1, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },
  phaseName: { ...typography.title2, color: colors.accent, marginTop: 2 },
  phaseProgress: { ...typography.caption1, color: colors.textTertiary, marginTop: spacing.xs },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  statCard: { width: (screenWidth - spacing.md * 2 - spacing.sm) / 2 - 1, alignItems: 'center', paddingVertical: spacing.md },
  statValue: { ...typography.title2, color: colors.white, marginTop: spacing.xs },
  statLabel: { ...typography.caption2, color: colors.textSecondary, marginTop: 2 },
  streakCard: { marginTop: spacing.md },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  streakEmoji: { fontSize: 36 },
  streakValue: { ...typography.title3, color: colors.white },
  streakSub: { ...typography.footnote, color: colors.textSecondary },
  sectionTitle: { ...typography.title3, color: colors.white, marginBottom: spacing.sm },
  barChart: { flexDirection: 'row', justifyContent: 'space-around', height: 140, alignItems: 'flex-end' },
  barColumn: { alignItems: 'center', flex: 1 },
  barValue: { ...typography.caption2, color: colors.textSecondary, marginBottom: 4 },
  barTrack: { width: 32, height: 80, backgroundColor: colors.elevated, borderRadius: 6, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { backgroundColor: colors.accent, borderRadius: 6, minHeight: 4 },
  barLabel: { ...typography.caption2, color: colors.textTertiary, marginTop: 4 },
});
