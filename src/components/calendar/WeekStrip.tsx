import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { format } from 'date-fns';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, borderRadius } from '../../theme/spacing';
import { getWeekDates, toISODate, isDateToday } from '../../utils/dateUtils';
import { PlanDay } from '../../types/plan';

interface WeekStripProps {
  currentDate: Date;
  planDays: PlanDay[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function WeekStrip({ currentDate, planDays, selectedDate, onSelectDate }: WeekStripProps) {
  const weekDates = getWeekDates(currentDate);

  return (
    <View style={styles.container}>
      {weekDates.map((date) => {
        const dateStr = toISODate(date);
        const isSelected = dateStr === selectedDate;
        const isToday = isDateToday(dateStr);
        const planDay = planDays.find((d) => d.date === dateStr);
        const hasSession = planDay && planDay.session.type !== 'rest';
        const isCompleted = planDay?.completed;

        return (
          <TouchableOpacity
            key={dateStr}
            style={[
              styles.dayCell,
              isSelected && styles.selectedCell,
              isToday && !isSelected && styles.todayCell,
            ]}
            onPress={() => onSelectDate(dateStr)}
          >
            <Text style={[styles.dayLabel, isSelected && styles.selectedText]}>
              {format(date, 'EEE')}
            </Text>
            <Text style={[styles.dayNumber, isSelected && styles.selectedText]}>
              {format(date, 'd')}
            </Text>
            {hasSession && (
              <View
                style={[
                  styles.dot,
                  isCompleted ? styles.completedDot : styles.pendingDot,
                  isSelected && styles.selectedDot,
                ]}
              />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  dayCell: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
    minWidth: 44,
  },
  selectedCell: {
    backgroundColor: colors.white,
  },
  todayCell: {
    backgroundColor: colors.surface,
  },
  dayLabel: {
    ...typography.caption2,
    color: colors.textTertiary,
    marginBottom: 2,
  },
  dayNumber: {
    ...typography.headline,
    color: colors.textPrimary,
  },
  selectedText: {
    color: colors.black,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 4,
  },
  pendingDot: {
    backgroundColor: colors.accent,
  },
  completedDot: {
    backgroundColor: colors.success,
  },
  selectedDot: {
    backgroundColor: colors.black,
  },
});
