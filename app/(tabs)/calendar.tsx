import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { addDays } from 'date-fns';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { WeekStrip } from '../../src/components/calendar/WeekStrip';
import { SessionCard } from '../../src/components/calendar/SessionCard';
import { colors } from '../../src/theme/colors';
import { typography } from '../../src/theme/typography';
import { spacing } from '../../src/theme/spacing';
import { useTrainingPlan } from '../../src/hooks/useTrainingPlan';
import { toISODate, formatDate, getWeekDates } from '../../src/utils/dateUtils';
import { PlanDay } from '../../src/types/plan';

export default function CalendarScreen() {
  const { plan, loading } = useTrainingPlan();
  const [selectedDate, setSelectedDate] = useState(toISODate(new Date()));
  const [weekOffset, setWeekOffset] = useState(0);

  const currentWeekDate = useMemo(() => addDays(new Date(), weekOffset * 7), [weekOffset]);

  const weekDays = useMemo<PlanDay[]>(() => {
    if (!plan) return [];
    const dates = getWeekDates(currentWeekDate);
    const dateStrs = new Set(dates.map((d) => toISODate(d)));
    return plan.days.filter((d) => dateStrs.has(d.date));
  }, [plan, currentWeekDate]);

  const selectedDay = useMemo(() => {
    return plan?.days.find((d) => d.date === selectedDate) ?? null;
  }, [plan, selectedDate]);

  // Days for the current week view
  const weekSessionDays = useMemo(() => {
    return weekDays.filter((d) => d.session.type !== 'rest');
  }, [weekDays]);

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
        <Text style={styles.title}>Training Plan</Text>
        {plan && (
          <Text style={styles.subtitle}>
            {plan.mode === 'A' ? '10-Week Hybrid' : plan.mode === 'B' ? 'Race Training' : plan.mode === 'C' ? 'Hybrid Maintainer' : plan.mode === 'F' ? 'Recovery' : 'Training'} · Week{' '}
            {weekDays[0]?.weekNumber ?? '?'} of {plan.totalWeeks}
          </Text>
        )}
      </View>

      {/* Week navigator */}
      <View style={styles.weekNav}>
        <TouchableOpacity onPress={() => setWeekOffset((w) => w - 1)}>
          <Feather name="chevron-left" size={24} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.weekLabel}>
          {formatDate(getWeekDates(currentWeekDate)[0], 'MMM d')} -{' '}
          {formatDate(getWeekDates(currentWeekDate)[6], 'MMM d')}
        </Text>
        <TouchableOpacity onPress={() => setWeekOffset((w) => w + 1)}>
          <Feather name="chevron-right" size={24} color={colors.white} />
        </TouchableOpacity>
      </View>

      <WeekStrip
        currentDate={currentWeekDate}
        planDays={plan?.days ?? []}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      {/* Selected day detail */}
      <View style={styles.dayDetail}>
        <Text style={styles.dayTitle}>{formatDate(selectedDate, 'EEEE, MMM d')}</Text>
        {selectedDay ? (
          <SessionCard
            planDay={selectedDay}
            onPress={() => {
              if (selectedDay.session.type === 'run') {
                router.push('/workout/run-log');
              } else if (selectedDay.session.type === 'strength') {
                router.push('/workout/strength-session');
              }
            }}
          />
        ) : (
          <Text style={styles.noSession}>No session planned</Text>
        )}
      </View>

      {/* Week overview */}
      <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>This Week</Text>
      <View style={styles.weekList}>
        {weekDays.map((day) => (
          <SessionCard
            key={day.date}
            planDay={day}
            compact
            onPress={() => setSelectedDate(day.date)}
          />
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { ...typography.body, color: colors.textSecondary },
  header: { marginTop: spacing.sm, marginBottom: spacing.md },
  title: { ...typography.largeTitle, color: colors.white },
  subtitle: { ...typography.subhead, color: colors.textSecondary, marginTop: 2 },
  weekNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  weekLabel: { ...typography.headline, color: colors.white },
  dayDetail: { marginTop: spacing.md },
  dayTitle: { ...typography.title3, color: colors.white, marginBottom: spacing.sm },
  noSession: { ...typography.body, color: colors.textTertiary },
  sectionTitle: { ...typography.title3, color: colors.white, marginBottom: spacing.sm },
  weekList: { gap: spacing.sm },
});
