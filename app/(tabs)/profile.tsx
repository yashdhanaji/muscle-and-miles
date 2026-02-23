import React from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing, borderRadius } from '../../src/theme/spacing';
import { useTrainingPlan } from '../../src/hooks/useTrainingPlan';
import { useWorkoutLogs } from '../../src/hooks/useWorkoutLogs';
import { useStrava } from '../../src/hooks/useStrava';
import { userStorage } from '../../src/storage/userStorage';
import { planStorage } from '../../src/storage/planStorage';
import { formatDistance } from '../../src/utils/formatters';
import { formatDate } from '../../src/utils/dateUtils';

export default function ProfileScreen() {
  const { plan } = useTrainingPlan();
  const { totalRunKm, totalRunCount, totalStrengthCount } = useWorkoutLogs();
  const { isConnected, athlete, loading: stravaLoading, lastSyncTime, connect, disconnect } = useStrava();

  const handleResetPlan = () => {
    Alert.alert(
      'Reset Training Plan?',
      'This will delete your current plan and take you back to onboarding.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await planStorage.removePlan();
            await userStorage.setHasOnboarded(false);
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  const handleResetAll = () => {
    Alert.alert(
      'Reset Everything?',
      'This will delete ALL your data including workout logs. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            await userStorage.clearAll();
            await planStorage.removePlan();
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <Text style={styles.title}>Profile</Text>

      {/* Plan summary */}
      <Card style={styles.planCard}>
        <Text style={styles.sectionTitle}>Current Plan</Text>
        {plan ? (
          <>
            <Text style={styles.planType}>
              {plan.mode === 'A' ? '10-Week Hybrid Beginner'
                : plan.mode === 'B' ? 'Race Training Plan'
                : plan.mode === 'C' ? `Hybrid Maintainer${plan.subMode ? ` (${plan.subMode})` : ''}`
                : plan.mode === 'F' ? 'Post-Race Recovery'
                : 'Training Plan'}
            </Text>
            <View style={styles.planDetails}>
              <Text style={styles.planDetail}>
                Started: {formatDate(plan.startDate)}
              </Text>
              <Text style={styles.planDetail}>
                Ends: {formatDate(plan.endDate)}
              </Text>
              <Text style={styles.planDetail}>
                {plan.totalWeeks} weeks total
              </Text>
              {plan.raceDate && (
                <Text style={[styles.planDetail, { color: colors.accent }]}>
                  Race day: {formatDate(plan.raceDate)}
                </Text>
              )}
            </View>
          </>
        ) : (
          <Text style={styles.noPlan}>No active plan</Text>
        )}
      </Card>

      {/* Lifetime stats */}
      <Card style={styles.statsCard}>
        <Text style={styles.sectionTitle}>Lifetime Stats</Text>
        <View style={styles.statsGrid}>
          <View style={styles.stat}>
            <Feather name="activity" size={18} color="#5DADE2" />
            <Text style={styles.statValue}>{formatDistance(totalRunKm)}</Text>
            <Text style={styles.statLabel}>Distance</Text>
          </View>
          <View style={styles.stat}>
            <Feather name="navigation" size={18} color="#5DADE2" />
            <Text style={styles.statValue}>{totalRunCount}</Text>
            <Text style={styles.statLabel}>Runs</Text>
          </View>
          <View style={styles.stat}>
            <Feather name="zap" size={18} color="#F39C12" />
            <Text style={styles.statValue}>{totalStrengthCount}</Text>
            <Text style={styles.statLabel}>Strength</Text>
          </View>
        </View>
      </Card>

      {/* Strava connection */}
      <Card style={styles.stravaCard}>
        <Text style={styles.sectionTitle}>Strava</Text>
        {stravaLoading ? (
          <ActivityIndicator color={colors.accent} />
        ) : isConnected ? (
          <View>
            <View style={styles.stravaConnected}>
              <View style={styles.stravaStatusDot} />
              <Text style={styles.stravaAthleteName}>
                {athlete ? `${athlete.firstname} ${athlete.lastname}`.trim() : 'Connected'}
              </Text>
            </View>
            {lastSyncTime && (
              <Text style={styles.stravaSyncTime}>
                Last synced: {formatDate(lastSyncTime)}
              </Text>
            )}
            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  'Disconnect Strava?',
                  'Your synced runs will remain, but new runs won\'t sync automatically.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Disconnect', style: 'destructive', onPress: disconnect },
                  ]
                );
              }}
              style={styles.stravaDisconnect}
            >
              <Text style={styles.stravaDisconnectText}>Disconnect</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.stravaConnectBtn} onPress={connect}>
            <Feather name="link" size={18} color={colors.white} />
            <Text style={styles.stravaConnectText}>Connect with Strava</Text>
          </TouchableOpacity>
        )}
      </Card>

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title="New Plan (Re-do Onboarding)"
          variant="secondary"
          onPress={handleResetPlan}
        />
        <Button
          title="Reset All Data"
          variant="secondary"
          onPress={handleResetAll}
          style={{ marginTop: spacing.sm }}
        />
      </View>

      <Text style={styles.version}>Muscle & Miles v1.0.0</Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.largeTitle, color: colors.white, marginTop: spacing.sm, marginBottom: spacing.lg },
  sectionTitle: { ...typography.caption1, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.sm },
  planCard: { marginBottom: spacing.md },
  planType: { ...typography.title3, color: colors.white },
  planDetails: { marginTop: spacing.sm, gap: 4 },
  planDetail: { ...typography.footnote, color: colors.textSecondary },
  noPlan: { ...typography.body, color: colors.textTertiary },
  statsCard: { marginBottom: spacing.lg },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { ...typography.title3, color: colors.white, marginTop: 4 },
  statLabel: { ...typography.caption2, color: colors.textSecondary, marginTop: 2 },
  stravaCard: { marginBottom: spacing.md },
  stravaConnected: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stravaStatusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.success },
  stravaAthleteName: { ...typography.headline, color: colors.white },
  stravaSyncTime: { ...typography.caption1, color: colors.textTertiary, marginTop: 4 },
  stravaDisconnect: { marginTop: spacing.sm },
  stravaDisconnectText: { ...typography.footnote, color: colors.error },
  stravaConnectBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: '#FC4C02', paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: 8, alignSelf: 'flex-start' },
  stravaConnectText: { ...typography.headline, color: colors.white },
  actions: { marginTop: spacing.md },
  version: { ...typography.caption1, color: colors.textTertiary, textAlign: 'center', marginTop: spacing.xl },
});
