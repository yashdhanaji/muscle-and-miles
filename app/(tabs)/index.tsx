import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { SessionCard } from '../../src/components/calendar/SessionCard';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import { useTrainingPlan } from '../../src/hooks/useTrainingPlan';
import { useTodaySession } from '../../src/hooks/useTodaySession';
import { useStreak } from '../../src/hooks/useStreak';
import { useStrava } from '../../src/hooks/useStrava';
import { useWorkoutLogs } from '../../src/hooks/useWorkoutLogs';
import { formatDate } from '../../src/utils/dateUtils';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function TodayScreen() {
  const { plan, loading } = useTrainingPlan();
  const { todaySession, upcomingSessions, currentWeek } = useTodaySession(plan);
  const { currentStreak } = useStreak(plan);
  const { isConnected, syncActivities } = useStrava();
  const { runLogs } = useWorkoutLogs();

  // Auto-sync Strava on tab focus (throttled inside the hook)
  useFocusEffect(
    useCallback(() => {
      if (isConnected) {
        syncActivities();
      }
    }, [isConnected, syncActivities])
  );

  // Check if today's session was synced via Strava
  const todayDate = new Date().toISOString().split('T')[0];
  const todaySyncedViaStrava = todaySession?.session.type === 'run' && todaySession.completed &&
    runLogs.some((l) => l.planDayDate === todayDate && l.source === 'strava');

  if (loading) {
    return (
      <ScreenContainer scroll={false}>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.date}>{formatDate(new Date(), 'EEEE, MMM d')}</Text>
      </View>

      {/* Streak & Week */}
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{currentStreak}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{currentWeek}</Text>
          <Text style={styles.statLabel}>
            Week {currentWeek} of {plan?.totalWeeks ?? 0}
          </Text>
        </Card>
        {plan?.raceDate && (
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>
              {Math.max(0, Math.ceil((new Date(plan.raceDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))}
            </Text>
            <Text style={styles.statLabel}>Days to Race</Text>
          </Card>
        )}
      </View>

      {/* Today's Session */}
      <Text style={styles.sectionTitle}>Today</Text>
      {todaySession ? (
        <View>
          <SessionCard
            planDay={todaySession}
            onPress={() => {
              if (todaySession.session.type === 'run') {
                router.push('/workout/run-log');
              } else if (todaySession.session.type === 'strength') {
                router.push('/workout/strength-session');
              }
            }}
          />
          {todaySyncedViaStrava && (
            <View style={styles.stravaBadge}>
              <Feather name="check-circle" size={14} color={colors.success} />
              <Text style={styles.stravaBadgeText}>Synced via Strava</Text>
            </View>
          )}
        </View>
      ) : (
        <Card>
          <View style={styles.restDay}>
            <Feather name="coffee" size={24} color={colors.textTertiary} />
            <Text style={styles.restText}>No session today. Enjoy your rest!</Text>
          </View>
        </Card>
      )}

      {/* Mode C: Persistent "Set a race goal" CTA */}
      {plan?.mode === 'C' && (
        <Card style={{ marginTop: spacing.lg }} onPress={() => router.push('/(tabs)/races')}>
          <View style={styles.raceCta}>
            <Feather name="flag" size={20} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={{ ...typography.headline, color: colors.white }}>Set a race goal</Text>
              <Text style={{ ...typography.footnote, color: colors.textSecondary }}>
                Pick an Indian race and switch to a targeted training plan
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.textTertiary} />
          </View>
        </Card>
      )}

      {/* Upcoming */}
      {upcomingSessions.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>Coming Up</Text>
          <View style={styles.upcomingList}>
            {upcomingSessions.map((day) => (
              <SessionCard key={day.date} planDay={day} compact />
            ))}
          </View>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { ...typography.body, color: colors.textSecondary },
  header: { marginBottom: spacing.lg, marginTop: spacing.sm },
  greeting: { ...typography.largeTitle, color: colors.white },
  date: { ...typography.subhead, color: colors.textSecondary, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.md },
  statValue: { ...typography.title2, color: colors.accent },
  statLabel: { ...typography.caption2, color: colors.textSecondary, marginTop: 2, textAlign: 'center' },
  sectionTitle: { ...typography.title3, color: colors.white, marginBottom: spacing.sm },
  restDay: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  restText: { ...typography.body, color: colors.textSecondary, flex: 1 },
  upcomingList: { gap: spacing.sm },
  raceCta: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stravaBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.xs, paddingLeft: spacing.sm },
  stravaBadgeText: { ...typography.caption1, color: colors.success },
});
